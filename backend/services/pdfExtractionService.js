const { PDFParse } = require('pdf-parse');

const MAX_EXTRACTED_CHARS = 45000;

const makePdfError = (message, status = 400) => {
  const err = new Error(message);
  err.status = status;
  err.isAppError = true;
  return err;
};

/**
 * Verify that the uploaded buffer begins with the standard PDF signature (%PDF-).
 */
const hasPdfSignature = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) {
    return false;
  }
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
};

/**
 * Mask sensitive personal identifiers (PAN, Aadhaar-like IDs, emails, phones,
 * and full account/card numbers) before sending report text to external AI.
 */
const maskSensitiveInfo = (rawText) => {
  let text = String(rawText || '');

  // Mask Indian PAN numbers (e.g., ABCDE1234F)
  text = text.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, '[MASKED_PAN]');

  // Mask email addresses
  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[MASKED_EMAIL]');

  // Mask Indian mobile/phone numbers
  text = text.replace(/(?:\+91[\s-]?)?[6-9]\d{9}\b/g, '[MASKED_PHONE]');

  // Mask 12-digit Aadhaar-like numbers with spaces or hyphens
  text = text.replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, '[MASKED_ID]');

  // Mask long account/card numbers (8–19 digits), preserving only last 4 digits for comparison
  text = text.replace(/\b\d{4,15}(\d{4})\b/g, 'XXXX$1');

  return text;
};

/**
 * Extract text from an in-memory PDF buffer and mask sensitive identifiers.
 * Rejects encrypted, corrupted, empty, or image-only/scanned PDFs.
 */
const extractAndMaskPdfText = async (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw makePdfError('The uploaded PDF file is empty.', 400);
  }

  if (!hasPdfSignature(buffer)) {
    throw makePdfError(
      'Invalid file format. Please upload a genuine, uncorrupted PDF document.',
      400
    );
  }

  let parser;
  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    const rawText = (result?.text || '').trim();

    if (rawText.length < 40) {
      throw makePdfError(
        'No extractable text was found in this PDF. It appears to be a scanned or image-only document, which requires OCR support that is not currently enabled.',
        422
      );
    }

    const maskedText = maskSensitiveInfo(rawText).slice(0, MAX_EXTRACTED_CHARS);

    return {
      maskedText,
      pageCount: result?.total || null,
    };
  } catch (error) {
    if (error.isAppError) {
      throw error;
    }

    const name = error?.name || '';
    const msg = String(error?.message || '').toLowerCase();

    if (name === 'PasswordException' || msg.includes('password') || msg.includes('encrypted')) {
      throw makePdfError(
        'This PDF is password-protected or encrypted. Please remove the password and upload an unlocked copy.',
        400
      );
    }

    if (
      name === 'InvalidPDFException' ||
      name === 'FormatError' ||
      msg.includes('invalid pdf') ||
      msg.includes('corrupt')
    ) {
      throw makePdfError(
        'The uploaded PDF appears to be corrupted or unreadable. Please try downloading a fresh copy.',
        400
      );
    }

    throw makePdfError('Unable to read the uploaded PDF file. Please ensure it is a valid PDF.', 400);
  } finally {
    if (parser && typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
};

module.exports = {
  hasPdfSignature,
  maskSensitiveInfo,
  extractAndMaskPdfText,
};

