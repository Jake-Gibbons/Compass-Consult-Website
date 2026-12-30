# Resource library

The resource library is one directory, `assets/resources/`. It is a copy of the supplied OneDrive folder. Category names and filenames are unchanged. Marketing is not part of this directory, and `assets/images/infographics/Marketing/` is untouched.

The webpage lists this folder tree. It does not split the same files into separate Files and Infographics directories.

`assets/resources/_previews/` holds lightweight WebP thumbnails so the page does not download every original up front. Those previews are not listed as library files.

The Staying Close Word guide is in both Education & Skills and Government & Devolution, matching the supplied folder. The two copies are the same file.

Featured is a virtual section shown first. It is not a folder on disk. Featured resources are selected explicitly in the catalogue and remain in their original category:

- `Government & Devolution/CCES Response to 10 Year Plan 18 Dec 26.pdf`
- `Government & Devolution/From a Welfare State to a Working State - Milburn Review.jpg`
- `Employment Policy & Employability/CCES Youth Opportunity Service Factsheet Dec 26_261223_122913.pdf`
- `Employment Policy & Employability/Youth Opportunity Service.jpg`
- `Housing/JS Blog Hope for Homelessness Dec 2026.pdf`
- `Housing/Rough Sleeping Programme 26.12.26.png`

The Milburn Review infographic also carries the `Milburn Review` topic tag, so it appears in the topic/tag view and search results.

Each file also stays in its original category. Only the latest uploads have the New label. That label is the catalogue `isNew` flag, not a date cutoff, so clear it on earlier entries when adding new ones.

PDF thumbnails are the first page. DOCX and PPTX use a format label, not a page or slide preview. PNG rows can open the original image.

Previous public URLs redirect to the new paths. The rules are marked in `netlify.toml`.

## Counts

| | |
|---|---|
| Files listed in the library | 121 |
| Unique files | 120 |
| Top-level categories | 8 |

## Folder tree

```
assets/resources/
├── Education & Skills/
├── Employment Policy & Employability/
│   └── Future Employment Support/
├── Governance & Project Management/
├── Government & Devolution/
├── Health & Social Care/
├── Housing/
├── Institute of Employability Professionals/
└── Leadership & Management/
```

## Adding a file

Put the original in the matching category under `assets/resources/`, using the filename you want visitors to see. Run `npm run sync:resources`. Then check the title and description in `data/resource-library.json`. Do not add Marketing files.
