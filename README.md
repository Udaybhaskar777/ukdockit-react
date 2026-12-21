# UK DocKit 2.0

Ad-free React document tools. Files are processed in the browser. No API keys, sign-in or backend are required.

## Run locally
Use Node 24 and npm. From this folder run:

    npm ci
    npm run dev

## Verify and deploy
    npm test
    npm run lint
    npm run build
    npm run preview

For Vercel, set the root to the folder containing package.json, use the Vite preset, build with npm run build and publish dist at the domain root. For static hosting, upload the contents of dist over HTTPS. Do not open index.html using file://. The production service worker caches application assets after the first successful online visit. Wait for caching to complete before disconnecting. Uploaded documents are not stored by the service worker.

## Features and limits
- Photo & Sign exports JPEG. Each KB means 1024 bytes. Custom cm entries use 300 pixels per inch for pixel conversion. Check actual current exam notices before using presets.
- Image to PDF fits each image on A4. A final size check prevents downloading a file over the limit. A very small target may require fewer pages or a higher limit.
- Organize and merge unlocked PDFs. Check detected blank pages before deleting them.
- Split & watermark takes comma-separated page numbers or ranges such as 3,1,5-7. Blank means all pages. Duplicates are removed. ZIP contains separate numbered PDFs. Watermarks use basic printable ASCII. Rewriting PDFs can affect forms and signatures. Keep originals.
- Text tools retain the existing cleanup and export options.
- Large files depend on browser memory. OCR, full interface translations and batch photo processing are outside this release.
