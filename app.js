const express = require("express");
const courseDB = require("./model/courseDB");
const session = require("express-session");

const app = express();

//*** Middleware */
app.use(session({
  secret: 'app-secret',
  resave: 'false',
  saveUninitialized: false,
  cookie: { maxAge: 600000 } //10 minutes
}));
app.use(express.urlencoded({ extended: false }));
app.set("view engine", "ejs");

const checkAuth = function(req,res,next){
  console.log(req.session.user);
  if(req.session.user) return next();
  res.redirect("/login");
};

app.get("/courses", checkAuth, function (req, res) {
  courseDB.getCourses(function (err, courses) {
    res.render("listCourses", { courses: courses });
  });
});

app.get("/login",function(req,res){
  res.render("login");
});

app.post("/login",function(req,res){
  const userData=[];
  userData.push(req.body.username);
  userData.push(req.body.passwd);
  courseDB.authenticate(userData,function(err,result,fields){
    console.log(result);
    console.log(result.length);
    if(result.length>0){
      req.session.user=result[0];
      res.redirect("/courses");
    }else{
      res.redirect("/login");
    }
  });
});

app.get("/courses/add", function (req, res) {
  res.render("addCourse", {});
});

app.post("/courses/add", function (req, res) {
  const courseData = [];
  courseData.push(req.body.courseNo);
  courseData.push(req.body.courseTitle);
  courseData.push(Number(req.body.creditHrs));
  courseData.push(req.body.semester);
  courseDB.addCourse(courseData,function(err,result,fields){
    console.log(err);
    console.log(result);
    res.redirect("/courses");
  });
});

app.get("/courses/delete/:key",function (req,res){
  const courseData = [];
  courseData.push(req.params.key);
  courseDB.deleteCourse(courseData, function (err, result,fields) {
    console.log(err);
    console.log(result);
    res.redirect("/courses");
  });
});

app.get("/courses/search", function (req, res) {
  let field = req.query.field;
  let values = [];
  values.push(req.query.svalue + "%");
  courseDB.searchCourses(req.query.field, values, function (err, courses) {
    res.render("listCourses", { courses: courses });
  });
});

app.listen(3000, function () {
  console.log("Listening on port 3000..");
});
