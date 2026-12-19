# Rolebook

A small job application tracker for keeping roles, dates and interview stages in one place. Find the two remote jobs in the demo, move one to **Interview**, then refresh to check your changes.

**HTML · CSS · JavaScript · Web Storage · CSV**

![Rolebook dashboard with six fictional job applications, stage totals and a searchable list](desktop.jpg)

## Try it locally

1. Download the source ZIP from **Code → Download ZIP** and extract it.
2. Open `index.html` in a modern browser. There are no dependencies or build steps.
3. Select **Add application**, enter a fictional role and company, then choose **Save application**.

For consistent storage behavior, use a static web server or GitHub Pages. If Python is installed, you can run `python -m http.server 8000 --bind 127.0.0.1` inside the project folder and open [localhost](http://127.0.0.1:8000/).

## How it works

- **Track progress.** Add, edit or delete a role. Use the stage dropdown to move it between Applied, Interview, Offer and Closed.
- **Narrow the list.** Combine stage, location and text filters. Sort by date or company. The cards count all applications even when the list is filtered.
- **Start fresh.** Remove sample data keeps your entries. Editing a sample with the pencil and saving converts it to a personal entry. A stage change alone keeps it marked as a sample.
- **Export a copy.** Export CSV downloads the complete list, including filtered-out rows. The Sample column distinguishes demo records. The app does not import CSV files.

<details>
<summary>Mobile layout</summary>

<img src="mobile.jpg" width="300" alt="Rolebook on a narrow phone screen with stacked stage filters and job cards">

</details>

## Code map

| File | What to look for |
| --- | --- |
| [index.html](index.html) | Form controls, dialogs and the reusable job row template |
| [style.css](style.css) | Layout, stage colors and small-screen media queries |
| [app.js](app.js) | `loadJobs()` reads local data, `save()` writes it and `render()` filters and draws the list |
| [logo.svg](logo.svg) | The book icon in the header and browser tab |

## Check the behavior

Start with the six examples and no active filters.

| Action | Expected result |
| --- | --- |
| Choose Remote | Two matching roles, six applications in total |
| Choose All locations and add Junior Developer at Demo Studio | Seven applications |
| Change that role to Interview and search for Demo | One match and three interviews in total |
| Export while the search is active | Seven data rows plus one header |
| Reload on the same site with storage enabled | Demo Studio still has the Interview stage |
| Delete Demo Studio and confirm | Six applications remain |

## Data and limitations

The app uses `localStorage` under the key `rolebook.jobs.v1`. Entered applications stay in the current browser on this origin. There is no account, backend or cross-device sync. Local files and the published site have separate storage. Clearing site data can remove saved entries. If storage is blocked, export a copy before closing the tab.

Use fictional records for demos. Keep personal CSV exports, credentials and private job correspondence out of the repository.

## Project

[Ankush Vhatkar](https://github.com/AnkushVhatkar-20) · Frontend learning project developed with AI assistance.
