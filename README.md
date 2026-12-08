# Ramzan Arif — Portfolio

Static, responsive portfolio using semantic HTML, CSS and vanilla JavaScript. Main content is delivered in HTML for crawlability.

## Preview
Run `npx serve .` in this directory, then open the local URL.

## Deploy to Vercel
Import this folder/repository into Vercel. Select **Other**, leave the build command empty, and use `.` as the output directory.

## Included SEO
- Title and meta description
- Canonical URL
- Robots directives
- Open Graph and Twitter metadata
- JSON-LD `Person`, `WebSite`, and `ProfilePage`
- `robots.txt`, `sitemap.xml`, and `llms.txt`
- Semantic static HTML content

## Before launch
1. Confirm the canonical hostname and social URLs.
2. Add a real `og-image.png` (1200×630 recommended) to the root.
3. Configure EmailJS to deliver contact-form messages to `rarifkhalil123@gmail.com`:
   - Create an EmailJS account and connect an email service.
   - Create an email template with `To Email` set to `{{to_email}}`; use `{{from_name}}`, `{{from_email}}`, `{{reply_to}}`, `{{subject}}`, and `{{message}}` in the template.
   - In `index.html`, replace `YOUR_EMAILJS_PUBLIC_KEY`, `YOUR_EMAILJS_SERVICE_ID`, and `YOUR_EMAILJS_TEMPLATE_ID` in `EMAILJS_CONFIG` with your EmailJS values.
   - The EmailJS public key is intended for browser use. Keep private service credentials and other secrets out of frontend code.
4. The portfolio assistant is a frontend-only FAQ bot with 20 hard-coded answer groups. It does not call an AI API. Unrelated questions are declined; unrecognized questions receive professional contact links.
5. Verify the domain in Google Search Console and Bing Webmaster Tools, then submit `/sitemap.xml`.
6. Test with Google Search Console URL Inspection, Rich Results Test, Schema Markup Validator, and PageSpeed Insights.
7. Confirm no `noindex` response headers are added by hosting.

SEO setup improves crawlability and understanding but cannot guarantee indexing, ranking, or AI citations. Only publish structured data that accurately represents visible page content.
