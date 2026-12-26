import { useEffect, useState } from "react";
import Button from "./Button";
import styles from "./Form.module.css";
import BackButton from "./BackButton";
import { useUrlPosition } from "../hooks/useUrlPosition";
import Message from "./Message";
import Spinner from "./Spinner";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useCities } from "../context/CitiesContext";
import { useNavigate } from "react-router-dom";

export function convertToEmoji(countryCode) {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
}

function Form() {
  const [curLat, curLng] = useUrlPosition();
  const { createCity, isLoading } = useCities();
  const navigate = useNavigate();

  const [isLoadingGeocoding, setIsLoadingGeocoding] = useState(false);
  const [geoApiError, setGeoApiError] = useState("");
  const [cityName, setCityName] = useState("");
  const [country, setCountry] = useState("");
  const [emoji, setEmoji] = useState();
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState("");
  //reversing lat-lng into location name
  const GEO_API_URL =
    "https://api.bigdatacloud.net/data/reverse-geocode-client";
  useEffect(
    function () {
      if (!curLat && !curLng) return;
      async function fetchCityData() {
        try {
          setGeoApiError("");
          setIsLoadingGeocoding(true);
          const response = await fetch(
            `${GEO_API_URL}?latitude=${curLat}&longitude=${curLng}`,
          );
          const data = await response.json();
          if (!data.countryCode)
            throw new Error("can't locate city in selected place");

          setCityName(data.city || data.locality || "");
          setCountry(data.countryName || "");
          setEmoji(convertToEmoji(data.countryCode || ""));
        } catch (error) {
          console.error(error);
          setGeoApiError(error.message);
        } finally {
          setIsLoadingGeocoding(false);
        }
      }
      fetchCityData();
    },
    [curLat, curLng],
  );
  if (isLoadingGeocoding) {
    return <Spinner />;
  }

  if (geoApiError) {
    return <Message message={geoApiError} />;
  }
  if (!curLat && !curLng)
    return <Message message="start by clicking on the map" />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!cityName || !date) return;

    const newcity = {
      cityName,
      country,
      emoji,
      date,
      notes,
      position: { lat: curLat, lng: curLng },
    };
    await createCity(newcity);
    navigate("/app/cities");
  }
  return (
    <form
      className={`${styles.form} ${isLoading ? styles.loading : ""}`}
      onSubmit={handleSubmit}
    >
      <div className={styles.row}>
        <label htmlFor="cityName">City name</label>
        <input
          id="cityName"
          onChange={(e) => setCityName(e.target.value)}
          value={cityName}
        />
        <span className={styles.countryMoji}>{emoji}</span>
      </div>

      <div className={styles.row}>
        <label htmlFor="date">When did you go to {cityName}?</label>
        <DatePicker
          id="date"
          dateFormat="yyyy-MM-dd"
          selected={date}
          date={date}
          onChange={(e) => setDate(e)}
        />
      </div>

      <div className={styles.row}>
        <label htmlFor="notes">Notes about your trip to {cityName}</label>
        <textarea
          id="notes"
          onChange={(e) => setNotes(e.target.value)}
          value={notes}
        />
      </div>

      <div className={styles.buttons}>
        <Button type="primary">Add</Button>
        <BackButton />
      </div>
    </form>
  );
}

export default Form;
