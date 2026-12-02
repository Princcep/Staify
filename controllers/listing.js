const Listing= require("../models/listing.js");

module.exports.index = async (req,res)=>{
    const allListing = await Listing.find({});
    res.render("listings/index.ejs",{allListing});
}

module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
}

module.exports.showListing = async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({path:"reviews",populate:{path:"author"},}).populate("owner");
    if(!listing){
        req.flash("error","Listing does not exist");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
};

module.exports.createListing = async (req, res) => {

    let url = req.file.path;
    let filename = req.file.filename;

    let newListing = new Listing(req.body.listing);

    newListing.image = { url, filename };
    newListing.owner = req.user._id;

    const location = req.body.listing.location;

    let mapLocationUnavailable = false;
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)}&format=jsonv2&limit=1`,
            {
                headers: {
                    "Accept": "application/json",
                    "User-Agent": "Staify/1.0"
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Location service returned HTTP ${response.status}`);
        }

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
            throw new Error(`Location service returned ${contentType || "an unknown content type"} instead of JSON`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error("Location service returned an unexpected response");
        }
        if (data.length === 0) {
            req.flash("error","Location not found");
            return res.redirect("/listings/new");
        }

        const longitude = Number(data[0].lon);
        const latitude = Number(data[0].lat);
        if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
            throw new Error("Location service returned invalid coordinates");
        }

        newListing.geometry = {
            type: "Point",
            coordinates: [longitude, latitude]
        };
    } catch (error) {
        console.error("Listing location lookup failed:", error);
        mapLocationUnavailable = true;
    }

    await newListing.save();

    req.flash(
        "success",
        mapLocationUnavailable
            ? "Listing created, but its map location is temporarily unavailable."
            : "new listing created"
    );
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing does not exist");
        return res.redirect("/listings");
    }
    let originalImgUrl= listing.image.url;
    originalImgUrl=originalImgUrl.replace("/upload","/upload/w_250")
    res.render("listings/edit.ejs", {listing,originalImgUrl});
};

module.exports.updateListing = async (req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});
    if(typeof req.file!=="undefined"){
         let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url,filename};
        await listing.save();
    }
    req.flash("success","listing updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req,res)=>{
     let {id} = req.params;
     await Listing.findByIdAndDelete(id);
     req.flash("success","listing deleted");
     res.redirect("/listings");
}