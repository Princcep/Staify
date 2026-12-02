const User = require("../models/user.js");
module.exports.renderSignUpForm =(req,res)=>{
    res.render("users/signup.ejs");
};

module.exports.signUp = async (req,res)=>{
    let registeredUser;
    try{
        let {username,email,password} = req.body;
        const newUser = new User({email,username})
        registeredUser = await User.register(newUser,password)
    }catch(e){
        req.flash("error",e.message);
        return res.redirect("/signup");
    }

    await new Promise((resolve,reject)=>{
        req.login(registeredUser,(err)=>{
            if(err){
                reject(err);
            }else{
                resolve();
            }
        });
    });

    req.flash("success","Welcome to Staify");
    res.redirect("/listings");
}

module.exports.rednerLoginForm = (req,res)=>{
    res.render("users/login.ejs");
};

module.exports.login = async (req,res)=>{
    req.flash("success","welcome back");
    res.redirect(res.locals.redirectUrl ||"/listings");
};

module.exports.logOut = (req,res,next)=>{
    req.logOut((err)=>{
        if(err){
            return next(err);
        }
    });
    req.flash("success","You are logged out");
    res.redirect("/listings");
};