module VietQR exposing (quicklink)

import Url

quicklink : String -> String -> String -> Int -> String -> String -> String -> String
quicklink baseUrl bank account template amount memo format =
    let
        ext =
            if String.toLower format == "svg" then
                ".svg"
            else
                ".png"

        slug =
            bank ++ "-" ++ account ++ "-" ++ template ++ ext

        base =
            String.dropRight 1 baseUrl

        params =
            List.filterMap identity
                [ if amount > 0 then Just ("amount=" ++ String.fromInt amount) else Nothing
                , if String.isEmpty memo then Nothing else Just ("addInfo=" ++ Url.percentEncode memo)
                ]

        query =
            if List.isEmpty params then
                ""
            else
                "?" ++ String.join "&" params
    in
    baseUrl ++ "/" ++ slug ++ query
