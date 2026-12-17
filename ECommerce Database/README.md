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
- Product form designer: product ID, name, quantity, price, category, CRUD controls and category filter/search UI.

## Project File

- `Project/Project.sln`

## Run

1. Open `Project/Project.sln` in Visual Studio.
2. Restore NuGet packages.
3. Configure a safe Oracle connection string outside source control.
4. Build and run with the compatible .NET Framework and Oracle client/provider setup.

## Archive limitation

The archived `Project/Project.csproj` references `Product_Form.cs`, but that code-behind file is not present in this folder. The product form's event logic therefore cannot be inspected, and the archived solution may not build as supplied. The Seller login handler also does not verify the entered password in the inspected code. The original source includes hard-coded database connection details; do not reuse or publish those credentials.

## Interactive Browser Preview

A [portfolio browser preview](https://alishah1029384756.github.io/AliShah1029384756/demos/university-ecommerce-database/) and [case study](https://alishah1029384756.github.io/AliShah1029384756/projects/university-ecommerce-database.html) are available. They use fictional data and local browser storage only; no Oracle database, C# runtime, real authentication or payments are connected. Product CRUD in the preview is illustrative because the original code-behind is missing.
