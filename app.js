const express = require('express');
const app = express();
const puppeteer = require('puppeteer');
const cheerio = require('cheerio');
const path = require('path');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));

let browser;

//get text, heading, and image from article
//https://www.theguardian.com/lifeandstyle/2021/dec/08/the-inner-lives-of-cats-what-our-feline-friends-really-think-about-hugs-happiness-and-humans

async function getData(url, page){
    try{
        await page.goto(url, {waitUntil : 'load', timeout : 0})

        const html = await page.evaluate( () => document.body.innerHTML);

        const $ = cheerio.load(html);

        let title = $("body > main > article > div > div > div:nth-child(4) > div > div > h1").text();

        let para1 = $(".dcr-130mj7b").text(); 

        let pic = $('#img-1 > picture > img').attr('src');

        //add newlines
        para1 = para1.replace(/\. /g, "$&\n");
        return{
            title, para1, pic
        }
    }
    catch(error){

        console.log(error);

    }
}

//start scraping
async function getResults(){
    browser = await puppeteer.launch({headless : false})

    const page = await browser.newPage();

    let catdata = await getData('https://www.theguardian.com/lifeandstyle/2021/dec/08/the-inner-lives-of-cats-what-our-feline-friends-really-think-about-hugs-happiness-and-humans', page);

    await browser.close();

    return catdata
}

//render page when the data is ready
app.get('/', async(req,res) =>{
        data = await getResults();
        try{
    
        res.render('index.ejs', { data: data})
    }
    catch(err){
        console.log(err.message);
    }
})

const server = app.listen(3000, function () {
    console.log('listening to port 3000')
});


