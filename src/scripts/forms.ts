function validatePhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function validateEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function setFieldError(form: HTMLFormElement, field: string, message: string): void {
  const input = form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
    `[name="${field}"]`
  );
  const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
  if (input) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearErrors(form: HTMLFormElement): void {
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => {
    el.textContent = '';
  });
  form.querySelectorAll('[aria-invalid]').forEach((el) => {
    el.removeAttribute('aria-invalid');
  });
}

function prefillFromQuery(): void {
  const params = new URLSearchParams(window.location.search);
  const productParam = params.get('product');
  const typeParam = params.get('type');
  if (!productParam && !typeParam) return;

  document.querySelectorAll<HTMLFormElement>('form.enquiry-form').forEach((form) => {
    if (productParam) {
      const select = form.querySelector<HTMLSelectElement>('select[name="productInterest"]');
      if (select) {
        const match = Array.from(select.options).find(
          (opt) => opt.value.toLowerCase() === productParam.toLowerCase()
        );
        if (match) {
          select.value = match.value;
        }
      }
    }
    if (typeParam) {
      const typeSelect = form.querySelector<HTMLSelectElement>('select[name="enquiryType"]');
      if (typeSelect) {
        const match = Array.from(typeSelect.options).find((opt) =>
          opt.value.toLowerCase().includes(typeParam.toLowerCase())
        );
        if (match) typeSelect.value = match.value;
      }
    }
  });
}

function renderStatus(
  region: HTMLElement,
  kind: 'success' | 'warning' | 'error',
  title: string,
  detail: string,
  fallbackLinks?: { whatsappUrl: string; mailtoUrl: string }
): void {
  region.innerHTML = '';
  const box = document.createElement('div');
  box.className = `form-status form-status--${kind}`;

  const strong = document.createElement('strong');
  strong.textContent = title;
  box.appendChild(strong);

  const p = document.createElement('p');
  p.style.margin = '0.35rem 0 0';
  p.textContent = detail;
  box.appendChild(p);

  if (fallbackLinks) {
    const actions = document.createElement('div');
    actions.className = 'fallback-actions';

    const wa = document.createElement('a');
    wa.href = fallbackLinks.whatsappUrl;
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.className = 'btn btn--whatsapp btn--sm';
    wa.textContent = 'Send via WhatsApp';

    const mail = document.createElement('a');
    mail.href = fallbackLinks.mailtoUrl;
    mail.className = 'btn btn--outline btn--sm';
    mail.textContent = 'Open in Email App';

    actions.appendChild(wa);
    actions.appendChild(mail);
    box.appendChild(actions);
  }

  region.appendChild(box);
}

function initEnquiryForms(): void {
  prefillFromQuery();

  document.querySelectorAll<HTMLFormElement>('form.enquiry-form').forEach((form) => {
    if (form.dataset.bound === 'true') return;
    form.dataset.bound = 'true';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors(form);

      const statusRegion = form.querySelector<HTMLElement>('.form-status-region');
      const submitBtn = form.querySelector<HTMLButtonElement>('[data-submit-btn]');
      const variant = form.dataset.formVariant || 'contact';
      const data = new FormData(form);
      const payload: Record<string, unknown> = {};
      data.forEach((value, key) => {
        payload[key] = typeof value === 'string' ? value.trim() : value;
      });
      payload.consent = Boolean(form.querySelector<HTMLInputElement>('input[name="consent"]')?.checked);

      let hasError = false;
      if (variant === 'dealer') {
        if (!String(payload.businessName || '')) {
          setFieldError(form, 'businessName', 'Please enter your business or firm name.');
          hasError = true;
        }
        if (!String(payload.contactPerson || '')) {
          setFieldError(form, 'contactPerson', 'Please enter the contact person name.');
          hasError = true;
        }
        if (!String(payload.city || '')) {
          setFieldError(form, 'city', 'Please enter your city.');
          hasError = true;
        }
        if (!String(payload.state || '')) {
          setFieldError(form, 'state', 'Please enter your state.');
          hasError = true;
        }
        if (!String(payload.businessType || '')) {
          setFieldError(form, 'businessType', 'Please select your business type.');
          hasError = true;
        }
      } else {
        if (!String(payload.name || '')) {
          setFieldError(form, 'name', 'Please enter your full name.');
          hasError = true;
        }
      }

      const phoneVal = String(payload.phone || '');
      if (!phoneVal || !validatePhone(phoneVal)) {
        setFieldError(form, 'phone', 'Please enter a valid 10–15 digit phone/mobile number.');
        hasError = true;
      }

      const emailVal = String(payload.email || '');
      if (!emailVal || !validateEmail(emailVal)) {
        setFieldError(form, 'email', 'Please enter a valid email address.');
        hasError = true;
      }

      if (String(payload.message || '').length < 10) {
        setFieldError(form, 'message', 'Please enter a brief requirement (at least 10 characters).');
        hasError = true;
      }

      if (!payload.consent) {
        setFieldError(form, 'consent', 'Please acknowledge the privacy notice before submitting.');
        hasError = true;
      }

      if (hasError) {
        if (statusRegion) {
          renderStatus(
            statusRegion,
            'error',
            'Please check the highlighted fields.',
            'All required contact and requirement fields must be completed accurately.'
          );
        }
        return;
      }

      const waNum = form.dataset.whatsappNumber || '919818437138';
      const fallbackEmail = form.dataset.fallbackEmail || 'dronaadhesive011@gmail.com';
      const summaryLines = [
        variant === 'dealer' ? 'COLMET Dealer & Distributor Application' : `COLMET ${payload.enquiryType || 'Website Enquiry'}`,
        variant === 'dealer'
          ? `Business: ${payload.businessName} | Contact: ${payload.contactPerson}`
          : `Name: ${payload.name}${payload.company ? ` (${payload.company})` : ''}`,
        `Phone: ${payload.phone} | Email: ${payload.email}`,
        variant === 'dealer' ? `Location: ${payload.city}, ${payload.state} | Type: ${payload.businessType}` : '',
        `Product Interest: ${payload.productInterest || 'General Range'}`,
        `Message: ${payload.message}`,
      ].filter(Boolean);
      const encodedBody = encodeURIComponent(summaryLines.join('\n'));
      const fallbackLinks = {
        whatsappUrl: `https://wa.me/${waNum}?text=${encodedBody}`,
        mailtoUrl: `mailto:${fallbackEmail}?subject=${encodeURIComponent(summaryLines[0])}&body=${encodedBody}`,
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.originalText = submitBtn.textContent || '';
        submitBtn.textContent = 'Submitting...';
      }

      try {
        const resp = await fetch(form.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        const result = await resp.json().catch(() => null);

        if (resp.ok && result?.ok && result?.delivered) {
          if (statusRegion) {
            renderStatus(
              statusRegion,
              'success',
              'Enquiry Delivered Successfully',
              result.message || 'Your enquiry has been sent to the Drona Adhesives team. We will respond shortly.'
            );
          }
          form.reset();
        } else if (resp.status === 503 || resp.status === 404 || resp.status === 405 || !result) {
          if (statusRegion) {
            renderStatus(
              statusRegion,
              'warning',
              'Mail Server Transport Not Configured on This Host',
              'Your form details passed validation, but automated email delivery requires the Node/SMTP backend to be configured by the administrator. Please send your pre-filled enquiry directly via WhatsApp or your Email app below.',
              fallbackLinks
            );
          }
        } else {
          if (statusRegion) {
            renderStatus(
              statusRegion,
              'error',
              'Unable to Deliver Automatically',
              result?.error || 'Please review your inputs or send your enquiry directly via WhatsApp or Email below.',
              fallbackLinks
            );
          }
        }
      } catch {
        if (statusRegion) {
          renderStatus(
            statusRegion,
            'warning',
            'Backend Endpoint Unavailable in Static Hosting Mode',
            'Automated server submission is unavailable on a static-only server. Use the instant buttons below to send your pre-filled enquiry via WhatsApp or Email.',
            fallbackLinks
          );
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.dataset.originalText || 'Submit';
        }
      }
    });
  });
}

initEnquiryForms();
