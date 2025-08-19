# Unity Bookshop

Welcome to the Unity Bookshop application, a web-based platform for managing book sales, inventory, orders, pickups, downloads, and user accounts. This repository contains both the frontend and backend code for the application.

## Setup Instructions

### Frontend Setup

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
2. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

### Backend Setup

1. Update the backend URL in the Vite configuration:
   - Open \`vite.config.js\`.
   - Modify the \`proxy.target\` to point to your backend server URL.
2. Start your backend server.

### Database Setup

1. Import the database schema:
   - Navigate to the \`/backend/db\` directory.
   - Import the \`db.sql\` file into phpMyAdmin to set up the database structure.
2. Configure environment variables:
   - Rename the \`.env.example\` file in the backend directory to \`.env\`.
   - Fill in the required environment variables (e.g., database credentials) in the \`.env\` file.

## Login Credentials

### Student Accounts

Use the following credentials to log in as a student:

| Email                        | Password    |
|------------------------------|-------------|
| chinwe.okeke@gmail.com       | unityuser   |
| abdul.musa@yahoo.com         | unityuser   |
| funmi.adebayo@outlook.com    | unityuser   |
| emeka.nwosu@gmail.com        | unityuser   |
| aisha.bello@gmail.com        | unityuser   |
| tunde.ogunleye@yahoo.com     | unityuser   |
| ngozi.eze@outlook.com        | unityuser   |
| ifeanyi.okoro@gmail.com      | unityuser   |
| zainab.ibrahim@yahoo.com     | unityuser   |
| chukwudi.obi@gmail.com       | unityuser   |

### Admin Accounts

Use the following credentials to log in as an admin:

| Email                        | Password    |
|------------------------------|-------------|
| admin1@unitybookshop.com     | unityadmin  |
| admin2@unitybookshop.com     | unityadmin  |

## Contributing

Contributions are welcome! Please fork this repository, make your changes, and submit a pull request. Ensure your code follows the project's coding standards and includes appropriate tests.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.