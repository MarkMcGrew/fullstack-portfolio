<?php
header("Content-Type: application/json");

function fetchUrl($url) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, trim($url));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_IPRESOLVE, CURL_IPRESOLVE_V4);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_USERAGENT, "Mozilla/5.0");
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $result = curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);
    return ["body" => $result, "error" => $err];
}

$city = isset($_GET["city"]) ? trim($_GET["city"]) : "San Tan Valley";

$geoParams = http_build_query([
    "name" => $city,
    "count" => 1,
    "language" => "en",
    "format" => "json"
]);

$geoUrl = "https://open-meteo.com?" . $geoParams;
$geoRes = fetchUrl($geoUrl);
$geoData = json_decode($geoRes["body"], true);

if (!$geoData || empty($geoData["results"])) {
    if (stripos($city, "san tan") !== false || $city === "85140" || $city === "85143") {
        $place = [
            "name" => "San Tan Valley",
            "admin1" => "Arizona",
            "latitude" => 33.1784,
            "longitude" => -111.5732
        ];
    } else {
        echo json_encode(["error" => $geoRes["error"] ? "Geo Error: " . $geoRes["error"] : "City not found."]);
        exit;
    }
} else {
    $place = $geoData["results"][0];
}

$weatherParams = http_build_query([
    "latitude" => $place["latitude"],
    "longitude" => $place["longitude"],
    "current" => "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    "daily" => "weather_code,temperature_2m_max,temperature_2m_min",
    "temperature_unit" => "fahrenheit",
    "wind_speed_unit" => "mph",
    "timezone" => "auto",
    "forecast_days" => 5
]);

$weatherUrl = "https://open-meteo.com?" . $weatherParams;
$weatherRes = fetchUrl($weatherUrl);
$weatherData = json_decode($weatherRes["body"], true);

if (!$weatherData || empty($weatherData["current"])) {
    echo json_encode(["error" => "Weather API blocked: " . ($weatherRes["error"] ?: "Empty response from server")]);
    exit;
}

echo json_encode([
    "place" => $place,
    "weather" => $weatherData
]);
