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
- Multiple forms contain hard-coded Oracle connection credentials. They are not repeated here; rotate any credentials that were ever used outside a local test environment.
- The inspected Seller login handler checks whether the seller name exists but does not validate the entered password. The Admin login also uses hard-coded credentials. This is academic code, not production authentication.
- Some handlers have inconsistent Oracle parameter names and connection cleanup; database behaviour needs runtime validation and repair before real use.
- The folder includes an HTML/CSS/JS scaffold labelled EduConnect. It is unrelated legacy material and is not a Retail Management System implementation.

## Interactive portfolio preview
A separate browser adaptation is available:
- [Retail Management System demo](https://alishah1029384756.github.io/AliShah1029384756/demos/university-retail-management/)
- [Case study](https://alishah1029384756.github.io/AliShah1029384756/projects/university-retail-management.html)

The browser preview uses fictional sample records and localStorage. It does not execute the original C#/WinForms code or connect to Oracle. Role selection is only a UI preview.
