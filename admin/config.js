// Public settings only. Nothing here is a secret:
// an OAuth client ID is meant to be public, and the sheet stays private
// because Google only gives its data to an account it's shared with.
window.DESK_CONFIG = {
  // From Google Cloud > APIs & Services > Credentials (Web client). Empty = sample mode only.
  clientId: "",
  // Built by Kristy Client Hub
  sheetId: "1JqLEfXLX6qHd2Dg0zxZJ7dpRW2BmjkkijeaRkgKA22w",
  // GA4 property number (Admin > Property details), e.g. "123456789". Empty = Traffic tab shows setup steps.
  ga4PropertyId: "",
  // Links shown in the app
  contractTemplate: "https://docs.google.com/document/d/1arMEcTVpBK4V8W0FRRe9sKgdyn2mvAP7MhRyzPndjtY/edit",
  signwell: "https://www.signwell.com/app/",
  paypalInvoices: "https://www.paypal.com/invoice/manage"
};
