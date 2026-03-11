import { createClient } from "@supabase/supabase-js";

import dotenv from "dotenv";

// Load env vars (important to do before using them!)
dotenv.config();
const supabase = createClient(
    process.env.SUPABASE_URL || "",
    process.env.SUPABASE_KEY || ""
);


export default supabase;


