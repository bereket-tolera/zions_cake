using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PastryBackend.Migrations
{
    /// <inheritdoc />
    public partial class AddBranchIdToMenuItem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "BranchId",
                table: "MenuItems",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_MenuItems_BranchId",
                table: "MenuItems",
                column: "BranchId");

            migrationBuilder.AddForeignKey(
                name: "FK_MenuItems_Branches_BranchId",
                table: "MenuItems",
                column: "BranchId",
                principalTable: "Branches",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_MenuItems_Branches_BranchId",
                table: "MenuItems");

            migrationBuilder.DropIndex(
                name: "IX_MenuItems_BranchId",
                table: "MenuItems");

            migrationBuilder.DropColumn(
                name: "BranchId",
                table: "MenuItems");
        }
    }
}
