Inventory Management System (IMS) - OOP Project

Group Roll Numbers:
- <ROLL_NO_1>
- <ROLL_NO_2>

Project Type:
- C++ (Visual Studio project)
- Runs as a console-based IMS application

Implemented Modules:
1. Administrator Module
- Sign in using `IMS_ADMIN_USERNAME` and `IMS_ADMIN_PASSWORD` environment variables
- Add/Edit/Delete Shopkeeper
- Add/Edit/Delete Customer
- Add/Edit/Delete Product
- View lists of Shopkeepers, Customers, Products

2. Shopkeeper Module
- Register
- Sign in
- Add Product
- Edit Own Product
- View Own Products

3. Customer Module
- Register
- Sign in
- Input wallet amount after login
- View products
- Purchase product (add to cart)
- View cart
- Update cart quantity
- Delete cart item
- Checkout with 2% tax and 200 delivery charges

Data Files Used (as required):
- shopkeeper.txt
- customer.txt
- products.txt
- addToCart.txt

Sequence to Run Program:
1. Open TestProjectGUI.sln in Visual Studio.
2. Select x64 Debug (or x64 Release).
3. Build solution.
4. Run project.
5. Use main menu to access Admin, Shopkeeper, Customer modules.

Admin credentials are supplied locally through `IMS_ADMIN_USERNAME` and `IMS_ADMIN_PASSWORD`; no default credential is provided.

Sample Data:
- `customer.txt` and `shopkeeper.txt` contain fictional coursework demo records only.
- The email addresses use the reserved `example.com` domain; contact/address values are placeholders, not real contact details.
- Sample password strings are not valid credentials. Do not use real personal data or production passwords in these files.

Notes:
- Replace roll number placeholders before final submission.
- Usernames are kept unique across Shopkeeper and Customer records.
- Product quantity 0 is treated as out of stock.


Security: administrator credentials must be configured locally through environment variables. This is coursework code, not production authentication.
