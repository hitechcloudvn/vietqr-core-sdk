import ballerina/url;

public function quicklink(string bankBin, string account, string template = "compact2", int amount = 0, string memo = "", string format = "png", string baseUrl = "/image") returns string|error {
    string ext = (format == "svg") ? ".svg" : ".png";
    string slug = bankBin + "-" + account + "-" + template + ext;
    string query = "";
    if amount > 0 {
        query = "?amount=" + amount.toString();
    }
    if memo != "" {
        string encoded = check url:encode(memo, "UTF-8");
        query = (query == "") ? "?addInfo=" + encoded : query + "&addInfo=" + encoded;
    }
    return baseUrl + "/" + slug + query;
}
