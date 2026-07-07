call rmdir /s /q dist
call rmdir /s /q generated-src

call npm i
call npm run generate:api
rem call npm run lint
call npm run build
