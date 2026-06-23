for mongoDB:
installation link: https://www.mongodb.com/try/download/community
github link: https://github.com/mongodb/mongodb-kubernetes/tree/master/docs/mongodbcommunity
in this link scroll down and select version 7.0.37 of mongodb , package msi, platform windows x64


----------------------------------
How to Generate a Secure JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
