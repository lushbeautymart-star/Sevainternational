# Seva International Pvt. Ltd. — Shopify Online Store 2.0 Theme

A bespoke, premium **Shopify Online Store 2.0** theme engineered for **Seva International Pvt. Ltd.**, focused exclusively on **two business divisions**:

1. **Pharmaceuticals – Medicines**
2. **Dry Fruits & Spices**

Built with native **Shopify Liquid**, **JSON templates**, **CSS design system**, **vanilla JavaScript**, **Shopify Cart API**, and native **Shopify contact forms**.

## Brand Palette
- **Navy Blue:** `#102B46`
- **Emerald Green:** `#147D64`
- **White:** `#FFFFFF`
- **Gold:** `#C5A15A`
- **Light Grey:** `#F5F7F9`

## Primary Shopify Collections to Create in Admin
Create these **3 collections** in **Shopify Admin → Products → Collections**:
1. `Pharmaceuticals` (handle: `pharmaceuticals`)
2. `Dry Fruits` (handle: `dry-fruits`)
3. `Spices` (handle: `spices`)

## Pages to Create in Shopify Admin
Assign each page to its matching Online Store 2.0 JSON template:
| Page Title | Handle | Theme Template |
|---|---|---|
| Pharmaceuticals | `pharmaceuticals` | `page.pharmaceuticals` |
| Dry Fruits & Spices | `dry-fruits-spices` | `page.dry-fruits-spices` |
| About Us | `about-us` | `page.about` |
| Contact Us | `contact` | `page.contact` |
| Business Enquiry | `business-enquiry` | `page.business-enquiry` |

## Product Metafields (Recommended)
Create under **Shopify Admin → Settings → Custom data → Products**:
- `custom.generic_name` (Single line text)
- `custom.manufacturer` (Single line text)
- `custom.dosage_strength` (Single line text)
- `custom.dosage_form` (Single line text)
- `custom.packaging` (Single line text)
- `custom.available_sizes` (Single line text)
- `custom.origin` (Single line text)

## Enquiry-Only Pharmaceutical Control
By default, **Force Request a Quote for Pharmaceutical products** is enabled in **Theme Settings → Divisions & Navigation Links**. Products tagged `prescription`, `restricted`, `enquiry-only`, or `quote-only` (or priced at `0`) automatically hide Add to Cart and open the **Request a Quote** modal pre-filled with the exact product name. Add the tag `direct-sale-approved` only when all regulatory and Shopify requirements for direct sales are confirmed.

## Deploying via GitHub
1. Commit and push this folder to a GitHub repository.
2. In **Shopify Admin → Online Store → Themes → Add theme → Connect from GitHub**, select your repository and branch.
3. Customize headings, logos, contact details, social links, and collections directly in the **Shopify Theme Editor**.
