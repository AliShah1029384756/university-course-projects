# ECommerce Database (Desktop Application)

![Course](https://img.shields.io/badge/Course-Database%20Systems-0ea5e9)
![Stack](https://img.shields.io/badge/Stack-C%23%20WinForms%20Oracle-16a34a)

## Overview

Desktop e-commerce management coursework implemented with C# Windows Forms, .NET Framework 4.7.2, Entity Framework 6 and Oracle Managed Data Access.

## Inspected application areas

- Login form with Admin and Seller role selection.
- Category form: list, add, update and delete categories.
- Seller form: list, add, update and delete seller records.
- Selling form: category-filtered product listing, cart line totals, bill creation, bill history and print preview.
- Product form: product ID, name, quantity, price and category CRUD, product listing, category filter/search and refresh.

## Project File

- `Project/Project.sln`

## Run

1. Open `Project/Project.sln` in Visual Studio.
2. Restore NuGet packages.
3. Configure a safe Oracle connection string outside source control.
4. Build and run with the compatible .NET Framework and Oracle client/provider setup.

## Archive repair and remaining limitations

The archive was missing `Project/Product_Form.cs` even though `Project.csproj` referenced it. A clearly labelled reconstructed code-behind has now been added. It restores the designer's product CRUD, category loading/filtering, grid selection and navigation handlers using the Product/Category columns referenced by the other archived forms. It is a compatibility repair, not recovered original author code, and has not been verified against a live Oracle schema. Set the `ORACLE_CONNECTION_STRING` environment variable before running the application. The connection string must point to a disposable local coursework database. The Admin login now reads local `COURSEWORK_ADMIN_USERNAME` and `COURSEWORK_ADMIN_PASSWORD` values; Seller login checks both username and password, but stores/checks passwords in plain text. This remains coursework-only and is not production authentication.

## Interactive Browser Preview

A [portfolio browser preview](https://alishah1029384756.github.io/AliShah1029384756/demos/university-ecommerce-database/) and [case study](https://alishah1029384756.github.io/AliShah1029384756/projects/university-ecommerce-database.html) are available. They use fictional data and local browser storage only; no Oracle database, C# runtime, real authentication or payments are connected. The browser preview remains a separate client-side adaptation; its CRUD is illustrative and does not execute the reconstructed C# code.


## Database configuration and security boundary

The source no longer contains a usable Oracle username/password. Set `ORACLE_CONNECTION_STRING` in the local process environment before running. Do not commit credentials or use production database access. The `App.config` connection-string value is a placeholder only. Treat any previously committed credential as exposed and rotate/revoke it if it was ever valid outside an isolated local test database.
