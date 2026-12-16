/* EXAMPLE DATA ONLY. Admin-controlled live dates will come from the future database. */
window.COMPETITION_PREVIEW_CONFIG = Object.freeze({
        mode:"preview",
        /* Future version reads admin-owned dates from the database; same source for both roles. */
        dates: [
            {id:"example-1",date:"2027-01-15",venue:null,time:null,status:"proposed"},
            {id:"example-2",date:"2027-01-23",venue:null,time:null,status:"proposed"},
            {id:"example-3",date:"2027-01-30",venue:null,time:null,status:"proposed"},
            {id:"example-4",date:"2027-02-06",venue:null,time:null,status:"proposed"}
        ]
    });
