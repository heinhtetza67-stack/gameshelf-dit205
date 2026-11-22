GameShelf cover photos — Original AI-generated game concept art

Files: Put all six .jpg files in <your GameShelf project>/public/games/
You can keep them as local static files; Vercel Blob is NOT required for these built-in covers.
GameShelf currently maps title -> /games/name.jpg for these six seed games.

Use in Windows VS Code:
1. Extract ZIP
2. Create public\games folder if missing
3. Copy .jpg files to public\games
4. npm run dev ; refresh browser (Ctrl+Shift+R)
5. To publish: git add public/games && git commit -m "Add GameShelf cover photos" && git push origin main

For additional games, enter /games/your-file.jpg in Edit Game > Cover image URL and Save game, after placing the matching file inside public/games.
Local files are deployed with Git and not editable through a runtime upload on Vercel. For user-uploaded new photos from the web UI, configure Vercel Blob and BLOB_READ_WRITE_TOKEN and keep images below 2 MB.
