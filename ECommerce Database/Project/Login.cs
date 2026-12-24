using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Oracle.ManagedDataAccess.Client;

namespace Project
{
    public partial class Login : Form
    {
        public static string Sellername = "";
        OracleConnection con = new OracleConnection(System.Environment.GetEnvironmentVariable("ORACLE_CONNECTION_STRING") ?? throw new System.InvalidOperationException("Set ORACLE_CONNECTION_STRING before running this coursework app."));

        public Login()
        {
            InitializeComponent();
        }

        private void btnClose_Click(object sender, EventArgs e)
        {
            Application.Exit();
        }

        private void selectRole_SelectedIndexChanged(object sender, EventArgs e)
        {

        }

        private void textBox1_TextChanged(object sender, EventArgs e)
        {

        }

        private void Login_Load(object sender, EventArgs e)
        {

        }

        private void pictureBox4_Click(object sender, EventArgs e)
        {
            if (txtUsername.Text == "" || txtPassword.Text == "")
            {
                MessageBox.Show("Please Enter the Username and Password");
            }
            else if (cbSelectRole.SelectedIndex > -1)
            {
                if (cbSelectRole.SelectedItem.ToString() == "Admin")
                {
                    string adminUsername = System.Environment.GetEnvironmentVariable("COURSEWORK_ADMIN_USERNAME");
                    string adminPassword = System.Environment.GetEnvironmentVariable("COURSEWORK_ADMIN_PASSWORD");
                    if (!string.IsNullOrEmpty(adminUsername) && !string.IsNullOrEmpty(adminPassword) &&
                        txtUsername.Text == adminUsername && txtPassword.Text == adminPassword)
                    {
                        Product_Form Prod = new Product_Form();
                        Prod.Show();
                        this.Hide();
                    }
                    else
                    {
                        MessageBox.Show("If You are Admin, Enter the Correct Username and Password");
                    }
                }
                else
                {
                    // Assuming you are handling Seller login
                    con.Open();
                    OracleDataAdapter sda = new OracleDataAdapter("SELECT count(*) FROM Seller WHERE Name = :username AND Password = :password", con);
                    sda.SelectCommand.Parameters.Add(new OracleParameter(":username", txtUsername.Text));
                    sda.SelectCommand.Parameters.Add(new OracleParameter(":password", txtPassword.Text));
                    DataTable dt = new DataTable();
                    sda.Fill(dt);

                    if (dt.Rows[0][0].ToString() == "1")
                    {
                        Sellername = txtUsername.Text;
                        Selling sell = new Selling();
                        sell.Show();
                        this.Hide();
                    }
                    else
                    {
                        MessageBox.Show("Wrong Username and Password");
                    }

                    con.Close();
                }
            }
            else
            {
                MessageBox.Show("Select the Role to Login");
            }

        }

        private void pictureBox5_Click(object sender, EventArgs e)
        {
            txtUsername.Text = "";
            txtPassword.Text = "";
        }
    }
}
