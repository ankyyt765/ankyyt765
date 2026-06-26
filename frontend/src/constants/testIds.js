export const NAV = {
  brand: "nav-brand-link",
  home: "nav-home-link",
  products: "nav-products-link",
  industries: "nav-industries-link",
  capabilities: "nav-capabilities-link",
  about: "nav-about-link",
  contact: "nav-contact-link",
  quoteCTA: "nav-quote-cta-button",
  mobileToggle: "nav-mobile-toggle-button",
};

export const HOME = {
  emergentLink: "home-emergent-link",
  hero: "home-hero-section",
  heroQuoteBtn: "home-hero-quote-button",
  heroExploreBtn: "home-hero-explore-button",
  productCard: (id) => `home-product-card-${id}`,
};

export const PRODUCTS = {
  search: "products-search-input",
  categorySelect: "products-category-select",
  resetBtn: "products-reset-button",
  card: (id) => `product-card-${id}`,
  viewBtn: (id) => `product-view-${id}`,
};

export const PRODUCT_DETAIL = {
  page: "product-detail-page",
  title: "product-detail-title",
  quoteBtn: "product-detail-quote-button",
};

export const QUOTE = {
  form: "quote-form",
  name: "quote-name-input",
  company: "quote-company-input",
  email: "quote-email-input",
  phone: "quote-phone-input",
  country: "quote-country-input",
  productType: "quote-product-type-select",
  material: "quote-material-input",
  finish: "quote-finish-input",
  quantity: "quote-quantity-input",
  specifications: "quote-specifications-textarea",
  message: "quote-message-textarea",
  submit: "quote-submit-button",
  success: "quote-success-message",
};

export const ADMIN = {
  loginInput: "admin-key-input",
  loginBtn: "admin-login-button",
  logoutBtn: "admin-logout-button",
  tabProducts: "admin-tab-products",
  tabQuotes: "admin-tab-quotes",
  newProductBtn: "admin-new-product-button",
  productNameInput: "admin-product-name-input",
  productCategoryInput: "admin-product-category-input",
  productDescInput: "admin-product-description-input",
  productSaveBtn: "admin-product-save-button",
  productDeleteBtn: (id) => `admin-product-delete-${id}`,
  productEditBtn: (id) => `admin-product-edit-${id}`,
  quoteStatusSelect: (id) => `admin-quote-status-${id}`,
  quoteDeleteBtn: (id) => `admin-quote-delete-${id}`,
};

export const CONTACT = {
  page: "contact-page",
  emailLink: "contact-email-link",
  phoneLink: "contact-phone-link",
};
