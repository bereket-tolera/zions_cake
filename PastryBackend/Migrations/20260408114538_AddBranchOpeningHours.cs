using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PastryBackend.Migrations
{
    /// <inheritdoc />
    public partial class AddBranchOpeningHours : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Fix any existing empty/null phone values before applying MaxLength constraints
            migrationBuilder.Sql("UPDATE [Orders] SET [CustomerPhone] = 'N/A' WHERE LTRIM(RTRIM([CustomerPhone])) = '' OR [CustomerPhone] IS NULL");
            migrationBuilder.Sql("UPDATE [Orders] SET [CustomerName] = 'N/A' WHERE LTRIM(RTRIM([CustomerName])) = '' OR [CustomerName] IS NULL");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [CustomerPhone] = 'N/A' WHERE LTRIM(RTRIM([CustomerPhone])) = '' OR [CustomerPhone] IS NULL");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [CustomerName] = 'N/A' WHERE LTRIM(RTRIM([CustomerName])) = '' OR [CustomerName] IS NULL");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [CakeType] = 'N/A' WHERE LTRIM(RTRIM([CakeType])) = '' OR [CakeType] IS NULL");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [Size] = 'N/A' WHERE LTRIM(RTRIM([Size])) = '' OR [Size] IS NULL");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [Flavor] = 'N/A' WHERE LTRIM(RTRIM([Flavor])) = '' OR [Flavor] IS NULL");
            migrationBuilder.Sql("UPDATE [ContactMessages] SET [Phone] = 'N/A' WHERE LTRIM(RTRIM([Phone])) = '' OR [Phone] IS NULL");
            migrationBuilder.Sql("UPDATE [ContactMessages] SET [Name] = 'N/A' WHERE LTRIM(RTRIM([Name])) = '' OR [Name] IS NULL");
            migrationBuilder.Sql("UPDATE [ContactMessages] SET [Message] = 'N/A' WHERE LTRIM(RTRIM([Message])) = '' OR [Message] IS NULL");
            // Truncate any values that exceed the new max lengths
            migrationBuilder.Sql("UPDATE [Orders] SET [CustomerPhone] = LEFT([CustomerPhone], 20) WHERE LEN([CustomerPhone]) > 20");
            migrationBuilder.Sql("UPDATE [Orders] SET [CustomerName] = LEFT([CustomerName], 100) WHERE LEN([CustomerName]) > 100");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [CustomerPhone] = LEFT([CustomerPhone], 20) WHERE LEN([CustomerPhone]) > 20");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [CustomerName] = LEFT([CustomerName], 100) WHERE LEN([CustomerName]) > 100");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [CakeType] = LEFT([CakeType], 50) WHERE LEN([CakeType]) > 50");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [Size] = LEFT([Size], 30) WHERE LEN([Size]) > 30");
            migrationBuilder.Sql("UPDATE [CakeRequests] SET [Flavor] = LEFT([Flavor], 100) WHERE LEN([Flavor]) > 100");
            migrationBuilder.Sql("UPDATE [ContactMessages] SET [Phone] = LEFT([Phone], 20) WHERE LEN([Phone]) > 20");
            migrationBuilder.Sql("UPDATE [ContactMessages] SET [Name] = LEFT([Name], 100) WHERE LEN([Name]) > 100");
            migrationBuilder.Sql("UPDATE [ContactMessages] SET [Message] = LEFT([Message], 1000) WHERE LEN([Message]) > 1000");
            migrationBuilder.AlterColumn<string>(
                name: "CustomerPhone",
                table: "Orders",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "CustomerName",
                table: "Orders",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "MenuItems",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Phone",
                table: "ContactMessages",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "ContactMessages",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Message",
                table: "ContactMessages",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Size",
                table: "CakeRequests",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Flavor",
                table: "CakeRequests",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "CustomerPhone",
                table: "CakeRequests",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "CustomerName",
                table: "CakeRequests",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "CakeType",
                table: "CakeRequests",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddColumn<string>(
                name: "OpeningHours",
                table: "Branches",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "OpeningHours",
                table: "Branches");

            migrationBuilder.AlterColumn<string>(
                name: "CustomerPhone",
                table: "Orders",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "CustomerName",
                table: "Orders",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "MenuItems",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "Phone",
                table: "ContactMessages",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "ContactMessages",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "Message",
                table: "ContactMessages",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000);

            migrationBuilder.AlterColumn<string>(
                name: "Size",
                table: "CakeRequests",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<string>(
                name: "Flavor",
                table: "CakeRequests",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "CustomerPhone",
                table: "CakeRequests",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "CustomerName",
                table: "CakeRequests",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "CakeType",
                table: "CakeRequests",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);
        }
    }
}
