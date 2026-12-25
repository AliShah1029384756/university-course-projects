# Retail Management System

![Course](https://img.shields.io/badge/Course-Database%20Systems-0ea5e9)
![Stack](https://img.shields.io/badge/Stack-C%23%20WinForms%20Oracle-16a34a)

## Overview
A C# Windows Forms retail management application using Oracle Managed Data Access. The archived source includes category, product and seller administration plus sales and bill workflows.

## Verified source workflows
- Splash/loading form followed by Admin/Seller role selection.
- Category listing, add, update and delete.
- Product listing, category filtering, add, update and delete.
- Seller listing, add, update and delete.
- Sales cart with product selection, quantity/price line totals and bill total.
- Bill record creation, bill history and print preview.

## Technology
- C# / .NET Framework 4.7.2
- Windows Forms
- Oracle Managed Data Access
- Entity Framework package/configuration references

## Run requirements
1. Open `Project.sln` in Visual Studio on Windows.
2. Restore NuGet packages.
3. Install/configure a compatible Oracle database and create the expected tables.
4. Replace the archived hard-coded connection strings with secure local configuration before running.
5. Build and test against a disposable database first.

## Important source cautions
- Oracle connection strings are now read from the local `ORACLE_CONNECTION_STRING` environment variable; the checked-in `App.config` value is a placeholder. Treat any previously committed credential as exposed and rotate/revoke it if it was ever valid outside an isolated local test database.
- The current Admin login reads credentials from local `COURSEWORK_ADMIN_USERNAME` and `COURSEWORK_ADMIN_PASSWORD` environment variables. Seller login validates both username and password in its database query. Seller passwords remain stored/compared in plain text, so this is coursework-only and not production authentication.
- Some handlers have inconsistent Oracle parameter names and connection cleanup; database behaviour needs runtime validation and repair before real use.
- The folder includes an HTML/CSS/JS scaffold labelled EduConnect. It is unrelated legacy material and is not a Retail Management System implementation.

## Interactive portfolio preview
A separate browser adaptation is available:
- [Retail Management System demo](https://alishah1029384756.github.io/AliShah1029384756/demos/university-retail-management/)
- [Case study](https://alishah1029384756.github.io/AliShah1029384756/projects/university-retail-management.html)

The browser preview uses fictional sample records and localStorage. It does not execute the original C#/WinForms code or connect to Oracle. Role selection is only a UI preview.


## Database configuration and security boundary

Set `ORACLE_CONNECTION_STRING` in the local process environment before running the coursework app, using a disposable local database. Never commit real credentials or connect this coursework application to production data. The checked-in `App.config` value is a placeholder only. The Admin login reads local `COURSEWORK_ADMIN_USERNAME` and `COURSEWORK_ADMIN_PASSWORD` values; Seller login checks both username and password, but passwords are still handled in plain text. This remains coursework-only and is not production-ready authentication software.
