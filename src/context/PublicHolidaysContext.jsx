import { createContext, useContext, useEffect, useState } from "react";

const PublicHolidaysContext = createContext(null);

const initialHolidays = [
  {
    id: 1,
    name: "New Year's Day",
    date: "2027-01-01",
  },
  {
    id: 2,
    name: "Workers' Day",
    date: "2027-05-01",
  },
  {
    id: 3,
    name: "Democracy Day",
    date: "2027-06-12",
  },
  {
    id: 4,
    name: "Christmas Day",
    date: "2027-12-25",
  },
  {
    id: 5,
    name: "Boxing Day",
    date: "2027-12-26",
  },
];

export function PublicHolidaysProvider({ children }) {
  const [publicHolidays, setPublicHolidays] = useState(() => {
    try {
      const savedHolidays = localStorage.getItem("meezak-public-holidays");

      return savedHolidays ? JSON.parse(savedHolidays) : initialHolidays;
    } catch {
      return initialHolidays;
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "meezak-public-holidays",
      JSON.stringify(publicHolidays),
    );
  }, [publicHolidays]);

  return (
    <PublicHolidaysContext.Provider
      value={{ publicHolidays, setPublicHolidays }}
    >
      {children}
    </PublicHolidaysContext.Provider>
  );
}

export function usePublicHolidays() {
  return useContext(PublicHolidaysContext);
}
