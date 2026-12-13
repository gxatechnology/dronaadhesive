import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiryPayload } from '../server/validation/enquiryValidator.js';

test('rejects contact payload with invalid email and short message', () => {
  const res = validateEnquiryPayload({
    name: 'Rajesh Sharma',
    phone: '9818437138',
    email: 'invalid-email',
    message: 'hi',
    consent: true,
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.email);
  assert.ok(res.errors.message);
});

test('rejects honeypot spam submission', () => {
  const res = validateEnquiryPayload({
    website_url: 'http://spam.example',
    name: 'Bot',
    phone: '9818437138',
    email: 'bot@example.com',
    message: 'Automated spam message content',
    consent: true,
  });
  assert.equal(res.ok, false);
  assert.equal(res.spam, true);
});

test('accepts valid contact enquiry payload', () => {
  const res = validateEnquiryPayload({
    name: 'Amit Verma',
    company: 'Verma Builders',
    enquiryType: 'Product Quote',
    phone: '+91 98184 37138',
    email: 'amit@vermabuilders.in',
    productInterest: 'Colmet Tile Adhesive Type-2 Grey',
    message: 'Need 200 bags of Type-2 Grey for a commercial site in Noida.',
    consent: true,
  });
  assert.equal(res.ok, true);
  assert.equal(res.data.name, 'Amit Verma');
});

test('accepts valid dealer application payload', () => {
  const res = validateEnquiryPayload(
    {
      businessName: 'Delhi Buildmart',
      contactPerson: 'Suresh Gupta',
      phone: '9818347236',
      email: 'sales@delhibuildmart.com',
      city: 'New Delhi',
      state: 'Delhi',
      businessType: 'Building Material Dealer',
      productInterest: 'Full COLMET Product Range',
      message: 'Interested in stocking Type-1, Type-2, and Epoxy Grout Kits.',
      consent: true,
    },
    'dealer'
  );
  assert.equal(res.ok, true);
  assert.equal(res.data.city, 'New Delhi');
});
