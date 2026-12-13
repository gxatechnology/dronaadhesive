export function sanitizeText(input, maxLen = 500) {
  if (typeof input !== 'string') return '';
  return input.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateEnquiryPayload(body, variant = 'contact') {
  const errors = {};

  // Honeypot trap
  if (body?.website_url && String(body.website_url).trim().length > 0) {
    return { ok: false, spam: true, errors: { spam: 'Spam submission rejected.' } };
  }

  const phone = sanitizeText(body?.phone, 30);
  const email = sanitizeText(body?.email, 160);
  const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 2500) : '';
  const productInterest = sanitizeText(body?.productInterest || 'General COLMET Range', 160);
  const consent = Boolean(body?.consent);

  if (!isValidPhone(phone)) {
    errors.phone = 'Valid 10-15 digit phone number is required.';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Valid email address is required.';
  }
  if (message.length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }
  if (!consent) {
    errors.consent = 'Privacy acknowledgement is required.';
  }

  if (variant === 'dealer') {
    const businessName = sanitizeText(body?.businessName, 160);
    const contactPerson = sanitizeText(body?.contactPerson, 120);
    const city = sanitizeText(body?.city, 80);
    const state = sanitizeText(body?.state, 80);
    const businessType = sanitizeText(body?.businessType, 100);

    if (!businessName) errors.businessName = 'Business name is required.';
    if (!contactPerson) errors.contactPerson = 'Contact person is required.';
    if (!city) errors.city = 'City is required.';
    if (!state) errors.state = 'State is required.';
    if (!businessType) errors.businessType = 'Business type is required.';

    if (Object.keys(errors).length > 0) {
      return { ok: false, spam: false, errors };
    }

    return {
      ok: true,
      data: {
        variant,
        businessName,
        contactPerson,
        phone,
        email,
        city,
        state,
        businessType,
        productInterest,
        message,
      },
    };
  }

  const name = sanitizeText(body?.name, 120);
  const company = sanitizeText(body?.company || '', 160);
  const enquiryType = sanitizeText(body?.enquiryType || 'General Enquiry', 100);

  if (!name) errors.name = 'Full name is required.';

  if (Object.keys(errors).length > 0) {
    return { ok: false, spam: false, errors };
  }

  return {
    ok: true,
    data: {
      variant: 'contact',
      name,
      company,
      enquiryType,
      phone,
      email,
      productInterest,
      message,
    },
  };
}
