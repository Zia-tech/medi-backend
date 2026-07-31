const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { request } = require("http");


const uploadDir = path.join(__dirname,"../../uploads/medi");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir,{recursive:true});
}


const storage =multer.diskStorage({
    destination:(req,file,cb) =>{
        cb(null,uploadDir)
    },
    filename:(req,file,cb) =>{
        const uniqueSufix =`${Date.now()}-${Math.round(Math.random() * 1e9)}`
        const ext=path.extname(file.originalname).toLowerCase();
        cb(null,`medi-${uniqueSufix}${ext}`);
    }

});


const fileFilter = (req,file,cb) =>{
    const allowedTypes =/jpeg|jpg|gif|png/;
    const extname =allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype){
        cb(null,true);
    } else{
        cb(new Error("only image files are allowed jpeg,jpg,gif,png"))

    }
};


const upload = multer({
    storage,
    fileFilter,
    limits:{
        fileSize: 5 * 1024 * 1024
    }
});

module.exports=upload.single("photo");