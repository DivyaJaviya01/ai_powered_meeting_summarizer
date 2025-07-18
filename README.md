### ⚙️ One-Time Setup: PowerShell Configuration

This step is only needed once on your computer to allow scripts to run.

1.  Right-click the **Start** menu and select **Windows PowerShell (Admin)**.
2.  Paste the following command and press Enter:
    ```powershell
    Set-ExecutionPolicy RemoteSigned
    ```
3.  When prompted, type `Y` and press Enter to confirm the change. You can now close this PowerShell window.

-----


### 🚀 Running Your Project

Follow these steps each time you want to work on your project.

1.  **Open Project Folder**: Open your project directory in a code editor like VS Code.

2.  **Install Dependencies**: If this is your first time running the project or if you've pulled new changes, open the integrated terminal in your code editor (you can usually open it with `Ctrl` + `~`) and run:

    ```bash
    npm install
    ```

    This command downloads and installs all the necessary packages listed in your `package.json` file.

3.  **Start the Development Servers**: Your project requires two separate processes to run at the same time. You will need **two separate terminal windows** for this.

      * **In your FIRST terminal**, run the command to start the Next.js application:

        ```bash
        npm run dev
        ```

        Your Next.js app will typically be available at `http://localhost:3000`.

      * **Open a SECOND terminal** (you can click the `+` icon in the VS Code terminal panel) and run the command to start the Genkit development environment:

        ```bash
        npm run genkit:dev
        ```

Your project is now fully running\! You have the Next.js frontend and the Genkit backend running simultaneously.
