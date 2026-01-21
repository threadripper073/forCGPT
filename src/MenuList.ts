import Login from "./pages/Login";

export const MenuList = {
    LoginPage:{
        menu_id:null,
        menu_action:null,
        component:Login,
        route:"/login"
    },
    CountryList:{
        menu_id:74,
        menu_action:"Allow",
        component:Login,
        route:"/login"
    },
    CountryCreate:{
        menu_id:74,
        menu_action:"Create",
        component:Login,
        route:"/login"
    },
}