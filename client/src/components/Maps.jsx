import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const PIN = { radius: 9, color: "#fff", weight: 2, fillColor: "#7469b6", fillOpacity: 1 };

const useLeafletMap = (containerRef, center, zoom) => {
  const mapRef = useRef(null);
  const initialView = useRef([center, zoom]);

  useEffect(() => {
    const map = L.map(containerRef.current).setView(...initialView.current);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [containerRef]);

  return mapRef;
};

// Click the map to drop a pin.
export const LocationPicker = ({ value, onChange, zoomTo }) => {
  const containerRef = useRef(null);
  const mapRef = useLeafletMap(
    containerRef,
    value ? [value.lat, value.lng] : [20, 0],
    value ? 10 : 1
  );

  useEffect(() => {
    const map = mapRef.current;
    const pick = (e) => {
      const { lat, lng } = e.latlng.wrap();
      onChange({ lat, lng });
    };
    map.on("click", pick);
    return () => map.off("click", pick);
  }, [mapRef, onChange]);

  useEffect(() => {
    if (!value) return;
    const marker = L.circleMarker([value.lat, value.lng], PIN).addTo(mapRef.current);
    return () => marker.remove();
  }, [mapRef, value]);

  // Move to a place chosen from the search results.
  useEffect(() => {
    if (zoomTo) mapRef.current.setView([zoomTo.lat, zoomTo.lng], 13);
  }, [mapRef, zoomTo]);

  return <div className="map map-small" ref={containerRef} />;
};

// A gentle arc between two stops, like a flight line.
const arc = (from, to) => {
  const bend = 0.18;
  const mid = {
    lat: (from.lat + to.lat) / 2 + (to.lng - from.lng) * bend,
    lng: (from.lng + to.lng) / 2 - (to.lat - from.lat) * bend,
  };
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const point = (key) =>
      (1 - t) ** 2 * from[key] + 2 * (1 - t) * t * mid[key] + t ** 2 * to[key];
    return [point("lat"), point("lng")];
  });
};

// Built as DOM nodes so that entry text is never parsed as HTML.
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
};

const photo = (url, className) => {
  const img = element("img", className);
  img.src = url;
  img.alt = "";
  return img;
};

const photoPin = (entry, number) => {
  const pin = element("div", "photo-pin");
  if (entry.photos?.[0]) pin.append(photo(entry.photos[0], ""));
  else pin.append(element("span", "initial", entry.location.trim()[0]));
  if (number) pin.append(element("b", "", String(number)));
  return L.divIcon({
    html: pin,
    className: "pin-holder",
    iconSize: [52, 60],
    iconAnchor: [26, 60],
    popupAnchor: [0, -58],
  });
};

// Entries are expected oldest first; the route follows that order.
export const EntriesMap = ({ entries, focus, route = false, className = "map-large" }) => {
  const containerRef = useRef(null);
  const mapRef = useLeafletMap(containerRef, [20, 0], 2);
  const markersRef = useRef(new Map());
  const navigate = useNavigate();

  useEffect(() => {
    const map = mapRef.current;
    const layer = L.layerGroup().addTo(map);

    if (route) {
      entries.slice(1).forEach((entry, i) => {
        L.polyline(arc(entries[i].coords, entry.coords), {
          className: "route",
          interactive: false,
        }).addTo(layer);
      });
    }

    markersRef.current = new Map(
      entries.map((entry, i) => {
        const card = element("div", "trip-card");
        if (entry.photos?.[0]) card.append(photo(entry.photos[0], "trip-photo"));
        const link = element("a", "", "Read the story");
        link.href = `${process.env.PUBLIC_URL}/view/${entry._id}`;
        link.addEventListener("click", (e) => {
          e.preventDefault();
          navigate(`/view/${entry._id}`);
        });
        card.append(
          element("strong", "", entry.title),
          element("span", "", `${entry.location} · ${entry.date}`),
          link
        );
        const marker = L.marker([entry.coords.lat, entry.coords.lng], {
          icon: photoPin(entry, route ? i + 1 : 0),
          title: entry.title,
        })
          .bindPopup(card, { autoPan: false })
          .addTo(layer);
        return [entry._id, marker];
      })
    );
    return () => layer.remove();
  }, [mapRef, entries, route, navigate]);

  // Fly to the chosen stop, or show every stop when there is none.
  useEffect(() => {
    const map = mapRef.current;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const entry = focus && entries.find((e) => e._id === focus.id);

    if (entry) {
      map.flyTo([entry.coords.lat, entry.coords.lng], 9, { animate, duration: 2 });
      markersRef.current.get(entry._id).openPopup();
    } else if (entries.length) {
      map.closePopup();
      map.fitBounds(
        L.latLngBounds(entries.map((e) => [e.coords.lat, e.coords.lng])),
        { padding: [70, 70], maxZoom: 11 }
      );
    }
  }, [mapRef, entries, focus]);

  return <div className={`map ${className}`} ref={containerRef} />;
};
