
# Name: Insa Hassan | Roll No: fa-2024-bscs-261


# Quick Bite Restaurant — Assignment 4

## Project overview
Quick Bite Restaurant is a front-end restaurant ordering application prepared for Web Technologies Assignment 4. A customer can enter contact details, customize a meal from six menu categories, choose 1–10 identical meals, view a live subtotal, and review the calculated bill in a dynamic order-summary modal.

The project uses HTML, CSS, and vanilla JavaScript. It does not require a server, database, framework, or package installation.

## Project files
- `index.html` — customer form, menu area, quantity control, live summary, order buttons, and modal structure.
- `css/style.css` — visual design, form and menu styles, modal, and responsive layout.
- `js/menu.js` — menu categories and options stored as an array of objects.
- `js/app.js` — menu rendering, validation, selection handling, calculations, modal, confirmation, and reset.

## How to run
1. Keep the folder structure unchanged.
2. Open `index.html` in a modern browser, or open the folder in VS Code and use Live Server.
3. Enter customer name, contact number, and order type, then press Start order.
4. Choose one option in each category and set the meal quantity between 1 and 10.
5. Review the live subtotal and press Place order.
6. Review the modal, then choose Modify order or Confirm order.

## Menu and bill calculation
Menu data is kept in `menuData`, an array of category objects. Every category has four options, including None at PKR 0. The JavaScript loops through the data to create radio groups dynamically.

The bill follows the assignment rules:
- Subtotal = sum of selected item prices × number of meals.
- Below PKR 2,000: no discount.
- PKR 2,000 to below PKR 4,000: 10% discount.
- PKR 4,000 or above: 15% discount.
- Home Delivery: PKR 200 per order.
- Dine-in and Takeaway: no extra charge.
- Final bill = subtotal − discount + delivery charges.

An order cannot be placed when all six categories are set to None.

## JavaScript and DOM
The application uses `const` for fixed references and settings and `let` for values that can change. Functions separate menu rendering, selected-item reading, bill calculation, validation, subtotal updates, and modal display. `forEach` loops through categories and options, while `reduce` adds selected item prices. Event listeners respond to form submission, radio changes, quantity input, buttons, modal actions, and the Escape key. DOM text and attributes are updated dynamically. Customer-entered text is escaped before it is included in the summary.

## Validation and limitations
Customer name, contact number, and order type are required. The contact field accepts common Pakistani number formats with an optional country code, spaces, or hyphens. Quantity is restricted to 1–10. This is an educational front-end demo: confirmation only displays a message. It does not transmit orders, store customer data on a server, process payments, or provide actual delivery.

