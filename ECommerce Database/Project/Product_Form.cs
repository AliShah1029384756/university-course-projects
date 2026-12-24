// Reconstructed missing code-behind for the archived Product_Form designer.
// The original Product_Form.cs was absent from the archive. This implementation
// restores the designer's declared event handlers using the Product/Category
// columns referenced by the other archived forms. It is not claimed to be the
// original author's recovered source.
using System;
using System.Data;
using System.Windows.Forms;
using Oracle.ManagedDataAccess.Client;

namespace Project
{
    public partial class Product_Form : Form
    {
        private bool loadingCategories;

        private OracleConnection CreateConnection()
        {
            string connectionString = System.Environment.GetEnvironmentVariable("ORACLE_CONNECTION_STRING");
            if (string.IsNullOrWhiteSpace(connectionString))
                throw new InvalidOperationException(
                    "Set the ORACLE_CONNECTION_STRING environment variable to your Oracle connection string.");
            return new OracleConnection(connectionString);
        }

        public Product_Form()
        {
            InitializeComponent();
        }

        private void Product_Form_Load(object sender, EventArgs e)
        {
            LoadCategories();
            LoadProducts();
        }

        private void LoadProducts(string categoryName = null)
        {
            try
            {
                using (OracleConnection con = CreateConnection())
                using (OracleCommand cmd = con.CreateCommand())
                {
                    cmd.CommandText = "SELECT ID, Name, Quantity, Price, Category FROM Product";
                    if (!string.IsNullOrWhiteSpace(categoryName) &&
                        !categoryName.Equals("All Categories", StringComparison.OrdinalIgnoreCase))
                    {
                        cmd.CommandText += " WHERE Category = :category";
                        cmd.Parameters.Add("category", OracleDbType.Varchar2).Value = categoryName;
                    }

                    using (OracleDataAdapter adapter = new OracleDataAdapter(cmd))
                    {
                        DataTable table = new DataTable();
                        adapter.Fill(table);
                        productdgv.DataSource = table;
                    }
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Unable to load products. Check the Oracle connection and Product table.\n" + ex.Message,
                    "Product loading", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private void LoadCategories()
        {
            loadingCategories = true;
            try
            {
                using (OracleConnection con = CreateConnection())
                using (OracleCommand cmd = new OracleCommand(
                    "SELECT Name FROM Category ORDER BY Name", con))
                using (OracleDataAdapter adapter = new OracleDataAdapter(cmd))
                {
                    DataTable categories = new DataTable();
                    adapter.Fill(categories);

                    selectcategory.DataSource = null;
                    selectcategory.Items.Clear();
                    selectcategory.DisplayMember = "Name";
                    selectcategory.ValueMember = "Name";
                    selectcategory.DataSource = categories;

                    DataTable filter = categories.Copy();
                    DataRow all = filter.NewRow();
                    all["Name"] = "All Categories";
                    filter.Rows.InsertAt(all, 0);
                    searchcategory.DataSource = null;
                    searchcategory.Items.Clear();
                    searchcategory.DisplayMember = "Name";
                    searchcategory.ValueMember = "Name";
                    searchcategory.DataSource = filter;
                    searchcategory.SelectedIndex = 0;
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Unable to load categories. Check the Oracle connection and Category table.\n" + ex.Message,
                    "Category loading", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
            finally
            {
                loadingCategories = false;
            }
        }

        private bool TryReadForm(out int productId, out int quantity, out decimal price)
        {
            productId = 0;
            quantity = 0;
            price = 0m;

            if (!int.TryParse(txtID.Text.Trim(), out productId) ||
                productId <= 0 ||
                string.IsNullOrWhiteSpace(nametext.Text) ||
                !int.TryParse(quantitytxt.Text.Trim(), out quantity) ||
                quantity < 0 ||
                !decimal.TryParse(pricetxt.Text.Trim(), out price) ||
                price < 0m ||
                selectcategory.SelectedValue == null)
            {
                MessageBox.Show("Enter a positive product ID, product name, valid non-negative quantity and price, and select a category.",
                    "Invalid product details", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return false;
            }
            return true;
        }

        private void ClearForm()
        {
            txtID.Clear();
            nametext.Clear();
            quantitytxt.Clear();
            pricetxt.Clear();
            if (selectcategory.Items.Count > 0) selectcategory.SelectedIndex = 0;
        }

        private void btnAdd_Click(object sender, EventArgs e)
        {
            if (!TryReadForm(out int idValue, out int quantity, out decimal price)) return;
            try
            {
                using (OracleConnection con = CreateConnection())
                using (OracleCommand cmd = new OracleCommand(
                    "INSERT INTO Product (ID, Name, Quantity, Price, Category) VALUES (:id, :name, :quantity, :price, :category)", con))
                {
                    cmd.Parameters.Add("id", OracleDbType.Int32).Value = idValue;
                    cmd.Parameters.Add("name", OracleDbType.Varchar2).Value = nametext.Text.Trim();
                    cmd.Parameters.Add("quantity", OracleDbType.Int32).Value = quantity;
                    cmd.Parameters.Add("price", OracleDbType.Decimal).Value = price;
                    cmd.Parameters.Add("category", OracleDbType.Varchar2).Value = selectcategory.SelectedValue.ToString();
                    con.Open();
                    cmd.ExecuteNonQuery();
                }
                LoadProducts();
                ClearForm();
                MessageBox.Show("Product added successfully.");
            }
            catch (Exception ex) { MessageBox.Show("Unable to add product.\n" + ex.Message); }
        }

        private void btnUpdate_Click(object sender, EventArgs e)
        {
            if (!TryReadForm(out int idValue, out int quantity, out decimal price)) return;
            try
            {
                using (OracleConnection con = CreateConnection())
                using (OracleCommand cmd = new OracleCommand(
                    "UPDATE Product SET Name = :name, Quantity = :quantity, Price = :price, Category = :category WHERE ID = :id", con))
                {
                    cmd.Parameters.Add("name", OracleDbType.Varchar2).Value = nametext.Text.Trim();
                    cmd.Parameters.Add("quantity", OracleDbType.Int32).Value = quantity;
                    cmd.Parameters.Add("price", OracleDbType.Decimal).Value = price;
                    cmd.Parameters.Add("category", OracleDbType.Varchar2).Value = selectcategory.SelectedValue.ToString();
                    cmd.Parameters.Add("id", OracleDbType.Int32).Value = idValue;
                    con.Open();
                    int changed = cmd.ExecuteNonQuery();
                    if (changed == 0) { MessageBox.Show("No product found with that ID."); return; }
                }
                LoadProducts();
                ClearForm();
                MessageBox.Show("Product updated successfully.");
            }
            catch (Exception ex) { MessageBox.Show("Unable to update product.\n" + ex.Message); }
        }

        private void btnDelete_Click(object sender, EventArgs e)
        {
            if (!int.TryParse(txtID.Text.Trim(), out int idValue) || idValue <= 0)
            {
                MessageBox.Show("Select a product or enter a valid product ID.");
                return;
            }
            if (MessageBox.Show("Delete this product?", "Confirm deletion",
                MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes) return;

            try
            {
                using (OracleConnection con = CreateConnection())
                using (OracleCommand cmd = new OracleCommand("DELETE FROM Product WHERE ID = :id", con))
                {
                    cmd.Parameters.Add("id", OracleDbType.Int32).Value = idValue;
                    con.Open();
                    int changed = cmd.ExecuteNonQuery();
                    if (changed == 0) { MessageBox.Show("No product found with that ID."); return; }
                }
                LoadProducts();
                ClearForm();
                MessageBox.Show("Product deleted successfully.");
            }
            catch (Exception ex) { MessageBox.Show("Unable to delete product.\n" + ex.Message); }
        }

        private void productdgv_CellContentClick(object sender, DataGridViewCellEventArgs e)
        {
            if (e.RowIndex < 0 || e.RowIndex >= productdgv.Rows.Count) return;
            DataGridViewRow row = productdgv.Rows[e.RowIndex];
            if (row.IsNewRow) return;
            txtID.Text = Convert.ToString(row.Cells["ID"].Value);
            nametext.Text = Convert.ToString(row.Cells["Name"].Value);
            quantitytxt.Text = Convert.ToString(row.Cells["Quantity"].Value);
            pricetxt.Text = Convert.ToString(row.Cells["Price"].Value);
            string categoryName = Convert.ToString(row.Cells["Category"].Value);
            if (selectcategory.DataSource != null) selectcategory.SelectedValue = categoryName;
        }

        private void searchcategory_SelectionChangeCommitted(object sender, EventArgs e)
        {
            if (loadingCategories) return;
            string selected = Convert.ToString(searchcategory.SelectedValue);
            LoadProducts(selected);
        }

        private void selectcategory_SelectedIndexChanged(object sender, EventArgs e)
        {
            // Category selection is used by the Add/Update operations.
        }

        private void refreshbtn_Click(object sender, EventArgs e)
        {
            LoadCategories();
            LoadProducts();
        }

        private void panel1_Paint(object sender, PaintEventArgs e) { }

        private void btnClose_Click(object sender, EventArgs e) { Application.Exit(); }

        private void btnLogout_Click(object sender, EventArgs e)
        {
            Hide();
            new Login().Show();
        }

        private void btnManager_Click(object sender, EventArgs e)
        {
            Hide();
            new Seller().Show();
        }

        private void btnSelling_Click(object sender, EventArgs e)
        {
            Hide();
            new Selling().Show();
        }

        private void btnProducts_Click(object sender, EventArgs e)
        {
            Hide();
            new Category().Show();
        }
    }
}
