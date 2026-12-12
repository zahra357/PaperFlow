# PaperFlow

**A collaborative web application for managing, organizing, and studying scientific articles.**

PaperFlow brings article management, personal reading libraries, study progress, private research notes, and controlled article sharing into one unified workspace.

> **Project status:** Academic frontend prototype — Phase 2  
> **Application type:** ASP.NET Core Razor Pages with browser-side application logic

------------------------------------------------------------------------

## Overview

Researchers often keep article metadata, PDF files, reading progress, and personal notes across separate tools. PaperFlow is designed to make these activities easier to organize in one place while keeping article ownership, recipient permissions, and personal study content conceptually separate.

The current version focuses on the user interface and client-side behavior. It provides the main application screens and simulates the core workflows using local JSON seed data and browser storage.

## Features

### Account and user experience

- Sign-in and registration interfaces.
- User profile management and password-change flow.
- Role-aware navigation for researchers and administrators.
- Light and dark themes.
- Persian, right-to-left interface with responsive layouts.

### Article management

- Create, view, edit, and logically delete articles.
- Restore deleted articles.
- Store bibliographic information such as title, authors, abstract, DOI, keywords, publication year, source type, and category.
- Search, filter, and browse available articles.
- Attach a PDF file or provide a source URL.

### Personal library and study workspace

- Add accessible articles to a personal library.
- Track reading status:
  - To Read
  - Reading
  - Completed
- Open and navigate article PDFs in the study workspace.
- Create and manage private summaries and notes.
- Manage summary attachments within the limits of the local prototype.
- Keep personal study records separate from article ownership.

### Sharing and collaboration

- Share an owned article with another registered user.
- Grant either `View` or `Comment` permission.
- Review and revoke active shares.
- Leave an article shared by another user.
- View and manage comments according to the current permission rules.

### Administration and reporting

- Manage user accounts and article categories.
- Review recorded activity events.
- View reports for user activity, article statistics, reading progress, and sharing activity.

------------------------------------------------------------------------

## Technology Stack

| Technology                         | Purpose                                                         |
|------------------------------------|-----------------------------------------------------------------|
| .NET 10 / ASP.NET Core Razor Pages | Application hosting, page routing, and shared page layout       |
| C#                                 | Application startup and Razor Pages host configuration          |
| HTML5                              | Page structure                                                  |
| CSS3                               | Layout, visual styling, themes, and responsive behavior         |
| Vanilla JavaScript                 | Client-side interactions, validation, and application workflows |
| Bootstrap 5.3.3 RTL                | Responsive layout and RTL utility styling                       |
| JSON                               | Initial application data                                        |
| `localStorage`                     | Local application data, demo session, and preferences           |
| IndexedDB                          | Browser-local storage for uploaded article PDF bytes            |
| PDF.js                             | Rendering PDF documents in the study workspace                  |
| Vazirmatn                          | Persian user-interface typography                               |
| SVG                                | Application logo and interface icons                            |

The required frontend libraries and font assets are included in the repository under `wwwroot/vendor` and `wwwroot/assets`.

------------------------------------------------------------------------

## Application Pages

| Page                   | Route                      | Description                                         |
|------------------------|----------------------------|-----------------------------------------------------|
| Sign in / Registration | `/`                        | Account access and registration                     |
| Dashboard              | `/Dashboard`               | Personal overview and shortcuts                     |
| Article Search         | `/Articles`                | Search and filter articles                          |
| Article Details        | `/Articles/Details?id=...` | Article metadata, source, sharing, and comments     |
| My Articles            | `/Articles/Mine`           | Manage articles owned by the current user           |
| My Library             | `/Library`                 | Personal reading list and progress                  |
| Study Space            | `/Study`                   | PDF reader, notes, and summaries                    |
| Shared with Me         | `/SharedArticles`          | Articles shared with the current user               |
| Personal Archive       | `/Archive`                 | Personal records for articles without active access |
| Profile                | `/Profile`                 | Account information and preferences                 |
| Administration         | `/Admin`                   | User/category management and reports                |

------------------------------------------------------------------------

## Getting Started

### Prerequisites

- Windows, macOS, or Linux.
- **.NET 10 SDK**.
- A modern web browser.
- Optional: Visual Studio with the **ASP.NET and web development** workload.

No Node.js, Python, or SQL Server installation is required for the current prototype.

### Run with Visual Studio

1.  Clone or download this repository.

2.  Open `PaperFlow.sln` in Visual Studio.

3.  Make sure the .NET 10 SDK and ASP.NET web development workload are installed.

4.  Select the **PaperFlow** launch profile.

5.  Start the application with **F5** or **Ctrl + F5**.

6.  Open the local address:

    `http://localhost:5185/`

### Run from the command line

Open a terminal in the repository root — the directory containing `PaperFlow.sln` — and run:

``` bash
dotnet --list-sdks
dotnet restore PaperFlow.sln
dotnet build PaperFlow.sln
dotnet run --project PaperFlow.Web --launch-profile PaperFlow
```

Then visit:

`http://localhost:5185/`

Press `Ctrl + C` in the terminal to stop the application.

The port is configured in `PaperFlow.Web/Properties/launchSettings.json`. If it is changed, use the new local URL in the browser. Browser storage is origin-specific, so changing the port creates a separate local storage area.

### Demo Accounts

Use the following preloaded accounts to explore the researcher and administrator experiences:

|   **Role**    |      **Email**       | **Initial Password** |
|:-------------:|:--------------------:|:--------------------:|
|  Researcher   | `user@paperflow.ir`  |     `Demo@1405`      |
| Administrator | `admin@paperflow.ir` |     `Demo@1405`      |

**Important:** These credentials are for demonstration purposes only. They are not secure authentication credentials and must never be reused for real services. The prototype stores account and session data in the browser; if a demo password is changed locally, the initial password may no longer work in that browser profile.

------------------------------------------------------------------------

## Data and Application Architecture

### Initial data

The application starts with eleven JSON data collections under:

``` text
PaperFlow.Web/wwwroot/data/
```

These collections represent:

- Users
- Categories
- Articles
- File metadata
- Article shares
- Reading entries
- Summaries
- Notes
- Attachments
- Comments
- Activity logs

The browser loads the initial JSON data and uses it to initialize the local working data set.

### Browser storage

- Application data and demo credentials/session state are stored in browser `localStorage`.
- Uploaded article PDF bytes are stored in browser `IndexedDB`.
- The stored data belongs to the browser profile and application origin used to run the project.
- Clearing browser site data may permanently remove locally created or uploaded content.

The JSON files contain initial/demo data. They are not a server-side database.

### PDF reading

PDF.js is bundled locally under `wwwroot/vendor/pdfjs`. The study workspace uses it to render PDF pages in the browser. The current article PDF upload limit is **20 MB**.

The initial file metadata does not itself contain the PDF bytes. A real PDF must be uploaded in the running application to be stored in the browser and viewed there.

------------------------------------------------------------------------

## Project Structure

``` text
PaperFlow-Razor/
│
├── PaperFlow.sln
├── README.md
│
└── PaperFlow.Web/
    ├── PaperFlow.Web.csproj
    ├── Program.cs
    ├── appsettings.json
    │
    ├── Pages/
    │   ├── Admin/
    │   ├── Archive/
    │   ├── Articles/
    │   ├── Library/
    │   ├── Profile/
    │   ├── Shared/
    │   ├── SharedArticles/
    │   ├── Study/
    │   ├── Dashboard.cshtml
    │   └── Index.cshtml
    │
    └── wwwroot/
        ├── assets/
        ├── css/
        ├── data/
        ├── js/
        │   ├── components/
        │   ├── core/
        │   ├── data/
        │   ├── domain/
        │   ├── pages/
        │   └── services/
        └── vendor/
            ├── bootstrap
            ├── fonts/
            └── pdfjs/
```

### Main JavaScript modules

| Directory        | Responsibility                                                             |
|------------------|----------------------------------------------------------------------------|
| `js/core/`       | Theme handling and Jalali date utilities                                   |
| `js/data/`       | Loading and persisting browser-side data                                   |
| `js/domain/`     | Application rules, state operations, and report calculations               |
| `js/components/` | Shared UI components, article forms, charts, PDF reader, and admin reports |
| `js/pages/`      | Page-specific behavior                                                     |
| `js/services/`   | PDF file and profile photo browser-storage services                        |

------------------------------------------------------------------------

## Important Scope and Security Notes

PaperFlow is currently an **academic frontend prototype**, not a production-ready web service.

- Razor Pages hosts the application, defines page routes, and serves static assets.
- Core application workflows and data operations run in the user’s browser.
- There is no operational backend API, SQL database, or Entity Framework Core persistence layer in this version.
- Demo authentication, sessions, and permission checks are implemented client-side and must not be treated as production security controls.
- JSON seed files are delivered as static web assets and can be accessed by clients.
- Password reset is simulated locally; no real email is sent.
- Browser-local data is not synchronized between devices or users.

**Do not deploy this version for real users or store confidential research or personal information in it.** A production deployment would require server-side authentication and authorization, secure API endpoints, persistent database and file storage, server-side validation, and appropriate security controls.

Before publishing this repository publicly, review the sample records in `wwwroot/data/users.json` and replace any real personal names, email addresses, or other identifying information with fictional demo data.

------------------------------------------------------------------------

## Troubleshooting

### The application does not start

- Confirm that the .NET 10 SDK is installed.
- Run `dotnet --list-sdks` and verify that a `10.0.x` SDK is listed.
- Restore and build the solution again.
- Check that the **PaperFlow** launch profile is selected.

### Port 5185 is already in use

Stop the process using that port or change `applicationUrl` in `PaperFlow.Web/Properties/launchSettings.json`. Open the updated URL in the browser afterward.

### The PDF reader does not display a document

- Confirm that a PDF file has actually been uploaded in the current browser profile.
- Check that the file is within the 20 MB upload limit.
- Keep the local `wwwroot/vendor/pdfjs` files in place; the reader depends on these bundled assets.

### Local changes or uploaded files have disappeared

The prototype stores working data in browser storage. Clearing site data, switching browser profiles, or changing the application’s origin/port can make previous local data unavailable.

### Razor pages do not work when opened as files

Run the application through ASP.NET Core. Opening `.cshtml` files directly from File Explorer does not execute Razor Pages.

------------------------------------------------------------------------

## License

No license has been specified for this repository. All rights and third-party asset licenses remain subject to their respective owners until a license is added.
