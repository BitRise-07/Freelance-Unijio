import { useEffect, useState } from "react";
import { getPublicSettings } from "../services/settingsService.js";

export function usePublicSettings() {
  const [settings, setSettings] = useState({
    businessName: "Unijio",
    socialLinks: {},
  });
  useEffect(() => {
    let active = true;
    getPublicSettings()
      .then((data) => {
        if (active)
          setSettings({ businessName: "Unijio", socialLinks: {}, ...data });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return settings;
}
