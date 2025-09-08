# Image Converter (Node + Express + Sharp)

Simple web app to upload multiple images, preview them in the browser, convert to a chosen format (PNG, JPEG, BMP, GIF or WebP) using Sharp on the server, and download the converted files (single file or a ZIP for multiple files).

## Features
- Upload multiple images from the browser (drag & drop or file select)
- Preview selected images before upload
- Choose output format: PNG, JPEG, BMP, GIF or WebP
- Server converts files using Sharp and returns a single file or a ZIP archive

## Requirements
- Node.js (>=14 recommended)
- npm

## Quick start

1. Clone or open this project folder
2. Install dependencies

```bash
npm install
```

3. Copy the example env file and adjust if needed

```bash
cp .env.example .env
# edit .env to set PORT if you want (default in .env.example is provided)
```

4. Start the server

```bash
npm start
```

5. Open the web UI in your browser

```
http://localhost:3001
```

(If you changed PORT in `.env`, use that port instead.)

## Using the web UI

- Drag & drop images or click the input area to select multiple files.
- Choose an output format from the right-hand panel.
- Optionally toggle "Download as ZIP when multiple files" (default ON).
- Click "Upload & Convert". When the server finishes, the converted file(s) will be downloaded automatically.

## HTTP API

Endpoint: POST /convert

- Request (multipart/form-data):
  - images: one or more files (field name = `images`)
  - format: output format as text (one of `png`, `jpeg` (or `jpg`), `bmp`, `gif`, `webp`)

- Response:
  - If one file uploaded: server returns single converted image with an appropriate Content-Type and Content-Disposition attachment filename.
  - If multiple files uploaded: server returns a ZIP archive (`converted-images.zip`) containing all converted images.

Example (curl):

```bash
curl -X POST -F "images=@/path/to/a.png" -F "images=@/path/to/b.jpg" -F "format=webp" http://localhost:3001/convert --output converted.zip
```

## Notes & limitations

- Multer uses in-memory storage by default in this project. For large uploads or production, consider switching to disk storage or streaming to avoid high memory usage.
- Animated GIFs are not preserved as animations by Sharp in this simple flow; conversions will produce a static image (first frame). For full animated GIF support, use a GIF-specific tool.
- You can change quality/compression settings in `server.js` where Sharp is configured.
- Consider adding upload size limits and authentication for a public-facing service.

## Development & tests

- The project is minimal and doesn't include automated tests. Use the running UI to test uploads manually.

## License

MIT-style (no license file included) — adapt as needed.
