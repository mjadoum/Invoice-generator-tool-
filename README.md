# Invoice Generator - Web App

A browser-based invoice generator with a live A4 preview and clean, text-based PDF output. No server, no build step.

## Features

- **Live preview** that mirrors the PDF layout
- **Real-text PDF** drawn with jsPDF: selectable, searchable, sharp, around 10 KB, with proper page breaks and page numbers on long invoices
- **Auto-save**: the draft, your details, bank details and logo are kept in the browser (localStorage), so a refresh never loses work
- **Sequential invoice numbers** per month (`INV202612001`, `INV202612002`, …); the counter moves on after a download
- **Real due dates** worked out from the terms (Net 7/14/30)
- **Optional VAT %** with subtotal, VAT and balance due
- **£ / $ / €** formatted with `Intl.NumberFormat`
- **Editable "Your details" and logo** (PNG/JPG) in the UI, no code edits needed
- **Validation** before download (number, date, client name, non-zero total)
- **Shortcuts**: `Ctrl/Cmd + S` downloads the PDF, `Ctrl/Cmd + P` prints just the invoice
- Responsive, keyboard-friendly, and safe against HTML in inputs (everything is escaped)

## Quick start

1. Download or clone the repository
2. Open `index.html` in a browser (needs internet once for jsPDF and fonts from the CDN)
3. Fill in the client and line items
4. Click **Download PDF**

## Files

```
invoice-generator/
├── index.html            # Markup
├── styles.css            # All styles (design tokens at the top in :root)
├── invoice-generator.js  # State, rendering, PDF
├── logo.png              # Default logo (also embedded in the JS for the PDF)
└── README.md
```

## Customisation

**Your details / bank / logo**: change them in card **05 · Your details & logo**. They are saved in the browser.

**First-run defaults**: edit `DEFAULTS` at the top of `invoice-generator.js`:

```javascript
const DEFAULTS = {
    from: { name, title, address, city, postcode, phone, email },
    bank: { name, sort, acc },
    rate: 25,        // default rate for new line items
    terms: '14',     // days: '0' = on receipt
    currency: 'GBP', // GBP | USD | EUR
    vat: 0           // %
};
```

To see new defaults after you have used the tool, clear the site's storage (DevTools → Application → Local storage).

**Colours**: edit the CSS variables in `:root` in `styles.css` (`--accent` is the red). The PDF colours are in the `C` object in `invoice-generator.js`.

## Dependencies

- [jsPDF 2.5.1](https://github.com/parallax/jsPDF) (CDN)
- Inter and JetBrains Mono (Google Fonts; falls back to system fonts offline)

## Hosting

Any static host works: GitHub Pages, Netlify, Vercel, or a plain web server.

## License

MIT

## Author

Mustafa Jadoun - Web Developer
- Email: mjadoon133@gmail.com
- Phone: 07460032396
