import React, { useState, useRef, useEffect } from "react";

/* ---------- SAMPLE PLAYERS (with containerOffset added) ---------- */
const samplePlayers = [
  {
    player_name: "ARJUN",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80",
    personality: ["Strategic", "Calm", "Observant"],
    strengths: ["Alliance builder", "Task performer"],
    weaknesses: ["Short temper"],
    current_mood: "Focused",
    relationships: { Neha: 78, Ravi: 32, Kriti: 55 },
    recent_events: ["Won immunity task", "Had argument with Ravi"],
    strategy: "Plays safe but strikes at the right moment",
    imageEdit: {
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      fit: "cover",
      viewport: { width: 120, height: 120, radius: 12 },
      photoGap: { top: 8, right: 12, bottom: 12, left: 8 },
      containerOffset: { x: 0, y: 0 },
    },
  },
  {
    player_name: "NEHA",
    avatar:
      "https://images.unsplash.com/photo-1545996124-1f9a5f56f1a7?w=800&q=80",
    personality: ["Emotional", "Drama", "Loyal"],
    strengths: ["Social game", "Empathy"],
    weaknesses: ["Overtrusting"],
    current_mood: "Suspicious",
    relationships: { Arjun: 78, Ravi: 42, Kriti: 61 },
    recent_events: ["Formed a secret alliance"],
    strategy: "Use emotions to control the narrative",
    imageEdit: {
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      fit: "cover",
      viewport: { width: 120, height: 120, radius: 12 },
      photoGap: { top: 8, right: 12, bottom: 12, left: 8 },
      containerOffset: { x: 0, y: 0 },
    },
  },
];

/* ---------- THEMES ---------- */
const defaultThemes = {
  gold: {
    name: "Gold",
    bg: "bg-gradient-to-br from-gray-900 to-gray-800",
    accent: "#ffd700",
  },
  neon: {
    name: "Neon",
    bg: "bg-gradient-to-br from-purple-900 to-blue-900",
    accent: "#00ffea",
  },
  dark: {
    name: "Dark",
    bg: "bg-gradient-to-br from-gray-900 to-gray-700",
    accent: "#ff6b6b",
  },
  retro: {
    name: "Retro",
    bg: "bg-gradient-to-br from-yellow-900 to-orange-800",
    accent: "#ffd166",
  },
};

export default function App() {
  const [players, setPlayers] = useState(samplePlayers);
  const [selectedTheme, setSelectedTheme] = useState("gold");
  const [showSections, setShowSections] = useState({
    personality: true,
    strengths: true,
    weaknesses: true,
    mood: true,
    relationships: true,
    events: true,
    strategy: true,
  });
  const [customStyle, setCustomStyle] = useState({
    borderRadius: 16,
    cardWidth: 340,
    fontSize: 14,
    boxShadow: true,
  });
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [jsonInput, setJsonInput] = useState("");
  const [playerNamePrefix, setPlayerNamePrefix] = useState("");
  const cardsRef = useRef([]);

  useEffect(() => {
    cardsRef.current = cardsRef.current.slice(0, players.length);
  }, [players]);

  /* ---------- Load / Upload ---------- */
  function loadSample() {
    setPlayers(samplePlayers);
  }
  function handleJsonPaste() {
    try {
      const parsed = JSON.parse(jsonInput);
      if (Array.isArray(parsed)) setPlayers(parsed);
      else setPlayers([parsed]);
      setJsonInput("");
    } catch (e) {
      alert("Invalid JSON: " + e.message);
    }
  }
  function handleFileUpload(e) {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed)) setPlayers(parsed);
        else setPlayers([parsed]);
      } catch (err) {
        alert("Upload failed: invalid JSON");
      }
    };
    reader.readAsText(f);
  }

  /* ---------- Player CRUD ---------- */
  function addPlayer() {
    setPlayers((prev) => [
      ...prev,
      {
        player_name: playerNamePrefix || `Player ${prev.length + 1}`,
        avatar:
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80",
        personality: ["Unknown"],
        strengths: [],
        weaknesses: [],
        current_mood: "Neutral",
        relationships: {},
        recent_events: [],
        strategy: "",
        imageEdit: {
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          fit: "cover",
          viewport: { width: 120, height: 120, radius: 12 },
          photoGap: { top: 8, right: 12, bottom: 12, left: 8 },
          containerOffset: { x: 0, y: 0 },
        },
      },
    ]);
    setPlayerNamePrefix("");
  }
  function removePlayer(idx) {
    setPlayers((prev) => prev.filter((p, i) => i !== idx));
    setActivePlayerIndex((s) => Math.max(0, Math.min(players.length - 2, s)));
  }
  function updatePlayerField(idx, field, value) {
    setPlayers((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy[idx][field] = value;
      return copy;
    });
  }

  /* ---------- Image Upload ---------- */
  function handleAvatarUpload(idx, file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updatePlayerField(idx, "avatar", reader.result);
    };
    reader.readAsDataURL(file);
  }

  /* ---------- Image Edit Helpers (with containerOffset merge) ---------- */
  function updateImageEdit(idx, newEdit) {
    setPlayers((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy[idx].imageEdit = { ...(copy[idx].imageEdit || {}), ...newEdit };

      // ensure viewport exists and merge viewport fields separately
      copy[idx].imageEdit.viewport = {
        ...(copy[idx].imageEdit.viewport || {
          width: 120,
          height: 120,
          radius: 12,
        }),
        ...(newEdit.viewport || {}),
      };

      // Normalize photoGap
      const existingGap = copy[idx].imageEdit.photoGap || {
        top: 8,
        right: 12,
        bottom: 12,
        left: 8,
      };
      if (typeof newEdit.photoGap === "number") {
        copy[idx].imageEdit.photoGap = {
          top: newEdit.photoGap,
          right: newEdit.photoGap,
          bottom: newEdit.photoGap,
          left: newEdit.photoGap,
        };
      } else if (typeof newEdit.photoGap === "object") {
        copy[idx].imageEdit.photoGap = { ...existingGap, ...newEdit.photoGap };
      } else {
        copy[idx].imageEdit.photoGap = existingGap;
      }

      // Merge containerOffset (allow partial updates)
      const existingContainer = copy[idx].imageEdit.containerOffset || {
        x: 0,
        y: 0,
      };
      if (typeof newEdit.containerOffset === "object") {
        copy[idx].imageEdit.containerOffset = {
          ...existingContainer,
          ...newEdit.containerOffset,
        };
      } else {
        copy[idx].imageEdit.containerOffset = existingContainer;
      }

      return copy;
    });
  }

  function resetImageEdit(idx) {
    setPlayers((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy[idx].imageEdit = {
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        fit: "cover",
        viewport: { width: 120, height: 120, radius: 12 },
        photoGap: { top: 8, right: 12, bottom: 12, left: 8 },
        containerOffset: { x: 0, y: 0 },
      };
      return copy;
    });
  }

  /* ---------- Export using native canvas ---------- */
  async function downloadCard(index) {
    const node = cardsRef.current[index];
    if (!node) return;

    try {
      // Create canvas and draw the card
      const canvas = await htmlToCanvas(node);
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${players[index].player_name || "player"}_card.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, "image/png");
    } catch (e) {
      alert(
        "Download failed. Please try right-clicking the card and saving the image."
      );
      console.error(e);
    }
  }

  async function downloadAll() {
    alert("Downloading all cards individually...");
    for (let i = 0; i < players.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500)); // Small delay between downloads
      await downloadCard(i);
    }
  }

  /* ---------- Canvas conversion helper ---------- */
  async function htmlToCanvas(element) {
    const canvas = document.createElement("canvas");
    const rect = element.getBoundingClientRect();
    const scale = 2; // Higher quality

    canvas.width = rect.width * scale;
    canvas.height = rect.height * scale;

    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    // Draw a white background
    ctx.fillStyle =
      window.getComputedStyle(element).backgroundColor || "#1f2937";
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Use foreignObject to render HTML to SVG to Canvas
    const data = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${rect.width}" height="${rect.height}">
        <foreignObject width="100%" height="100%">
          <div xmlns="http://www.w3.org/1999/xhtml">
            ${element.outerHTML}
          </div>
        </foreignObject>
      </svg>
    `;

    const img = new Image();
    const svgBlob = new Blob([data], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    return new Promise((resolve, reject) => {
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        resolve(canvas);
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  /* ---------- Relationship ---------- */
  function updateRelationship(playerIdx, otherName, value) {
    setPlayers((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy[playerIdx].relationships = copy[playerIdx].relationships || {};
      copy[playerIdx].relationships[otherName] = value;
      return copy;
    });
  }

  /* ---------- Utils ---------- */
  function safeNum(v, def = 0) {
    return typeof v === "number" && !isNaN(v) ? v : def;
  }

  /* ---------- Render ---------- */
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6">
        {/* Controls */}
        <div
          className="col-span-4 bg-gray-800 p-4 rounded-2xl shadow-lg overflow-auto"
          style={{ maxHeight: "90vh" }}
        >
          <h1 className="text-2xl font-bold mb-3">Big Boss Card Builder</h1>

          <div className="mb-4">
            <label className="block mb-2">Load players (JSON)</label>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full h-24 p-2 rounded bg-gray-900 text-sm"
              placeholder="Paste JSON array of players"
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={handleJsonPaste}
                className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700"
              >
                Load JSON
              </button>
              <input
                type="file"
                accept="application/json"
                onChange={handleFileUpload}
                className="text-xs file:mr-2 file:py-2 file:px-3 file:rounded file:border-0 file:bg-indigo-600 file:text-white file:cursor-pointer"
              />
            </div>
            <button
              onClick={loadSample}
              className="w-full mt-2 px-3 py-1 rounded bg-green-600 hover:bg-green-700"
            >
              Load Sample
            </button>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold">Themes</h3>
            <div className="flex gap-2 mt-2 flex-wrap">
              {Object.keys(defaultThemes).map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTheme(t)}
                  className={`px-3 py-1 rounded ${
                    selectedTheme === t
                      ? "ring-2 ring-offset-2 ring-indigo-400 bg-indigo-600"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  {defaultThemes[t].name}
                </button>
              ))}
            </div>
          </div>

          {/* Card style */}
          <div className="mb-4">
            <h3 className="font-semibold">Card Style</h3>
            <div className="mt-2 space-y-2">
              <label>Width: {customStyle.cardWidth}px</label>
              <input
                type="range"
                min={260}
                max={720}
                value={customStyle.cardWidth}
                onChange={(e) =>
                  setCustomStyle((s) => ({ ...s, cardWidth: +e.target.value }))
                }
                className="w-full"
              />

              <label>Border radius: {customStyle.borderRadius}px</label>
              <input
                type="range"
                min={0}
                max={48}
                value={customStyle.borderRadius}
                onChange={(e) =>
                  setCustomStyle((s) => ({
                    ...s,
                    borderRadius: +e.target.value,
                  }))
                }
                className="w-full"
              />

              <label>Font size: {customStyle.fontSize}px</label>
              <input
                type="range"
                min={12}
                max={20}
                value={customStyle.fontSize}
                onChange={(e) =>
                  setCustomStyle((s) => ({ ...s, fontSize: +e.target.value }))
                }
                className="w-full"
              />

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={customStyle.boxShadow}
                  onChange={(e) =>
                    setCustomStyle((s) => ({
                      ...s,
                      boxShadow: e.target.checked,
                    }))
                  }
                />{" "}
                Box shadow
              </label>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold">Show / Hide Sections</h3>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {Object.keys(showSections).map((k) => (
                <label key={k} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={showSections[k]}
                    onChange={(e) =>
                      setShowSections((s) => ({ ...s, [k]: e.target.checked }))
                    }
                  />{" "}
                  {k}
                </label>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold">Players</h3>
            <div className="space-y-2 max-h-48 overflow-auto p-2 bg-gray-900 rounded">
              {players.map((p, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2"
                >
                  <button
                    className={`text-left flex-1 px-2 py-1 rounded ${
                      activePlayerIndex === i
                        ? "bg-indigo-600"
                        : "hover:bg-gray-700"
                    }`}
                    onClick={() => setActivePlayerIndex(i)}
                  >
                    {p.player_name || `Player ${i + 1}`}
                  </button>
                  <button
                    onClick={() => removePlayer(i)}
                    className="px-2 py-1 rounded bg-red-600 hover:bg-red-700"
                  >
                    Del
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input
                value={playerNamePrefix}
                onChange={(e) => setPlayerNamePrefix(e.target.value)}
                placeholder="Name prefix"
                className="flex-1 p-2 rounded bg-gray-900"
              />
              <button
                onClick={addPlayer}
                className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => downloadAll()}
              className="flex-1 px-3 py-2 rounded bg-yellow-600 hover:bg-yellow-700 text-black font-semibold"
            >
              Download All
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(players));
                alert("Copied JSON to clipboard");
              }}
              className="px-3 py-2 rounded bg-indigo-600 hover:bg-indigo-700"
            >
              Export JSON
            </button>
          </div>
        </div>

        {/* Editor + Render */}
        <div className="col-span-8 overflow-auto" style={{ maxHeight: "90vh" }}>
          <div className="bg-gray-800 p-4 rounded-2xl shadow-lg mb-6">
            <h2 className="text-xl font-semibold mb-3">Player Editor</h2>
            {players[activePlayerIndex] ? (
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-4">
                  <label className="block mb-2">Name</label>
                  <input
                    value={players[activePlayerIndex].player_name}
                    onChange={(e) =>
                      updatePlayerField(
                        activePlayerIndex,
                        "player_name",
                        e.target.value
                      )
                    }
                    className="w-full p-2 rounded bg-gray-900"
                  />

                  <label className="block mt-2 mb-2">Avatar URL</label>
                  <input
                    value={players[activePlayerIndex].avatar}
                    onChange={(e) =>
                      updatePlayerField(
                        activePlayerIndex,
                        "avatar",
                        e.target.value
                      )
                    }
                    className="w-full p-2 rounded bg-gray-900"
                  />

                  <label className="block mt-2 mb-2">Upload Avatar</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleAvatarUpload(activePlayerIndex, e.target.files[0])
                    }
                    className="w-full text-sm"
                  />

                  <label className="block mt-2 mb-2">Mood</label>
                  <input
                    value={players[activePlayerIndex].current_mood}
                    onChange={(e) =>
                      updatePlayerField(
                        activePlayerIndex,
                        "current_mood",
                        e.target.value
                      )
                    }
                    className="w-full p-2 rounded bg-gray-900"
                  />
                </div>

                <div className="col-span-8">
                  <label className="block mb-2">
                    Personality (comma separated)
                  </label>
                  <input
                    value={players[activePlayerIndex].personality.join(", ")}
                    onChange={(e) =>
                      updatePlayerField(
                        activePlayerIndex,
                        "personality",
                        e.target.value.split(",").map((s) => s.trim())
                      )
                    }
                    className="w-full p-2 rounded bg-gray-900"
                  />

                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <label className="block mb-2">Strengths (comma)</label>
                      <input
                        value={(
                          players[activePlayerIndex].strengths || []
                        ).join(", ")}
                        onChange={(e) =>
                          updatePlayerField(
                            activePlayerIndex,
                            "strengths",
                            e.target.value.split(",").map((s) => s.trim())
                          )
                        }
                        className="w-full p-2 rounded bg-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Weaknesses (comma)</label>
                      <input
                        value={(
                          players[activePlayerIndex].weaknesses || []
                        ).join(", ")}
                        onChange={(e) =>
                          updatePlayerField(
                            activePlayerIndex,
                            "weaknesses",
                            e.target.value.split(",").map((s) => s.trim())
                          )
                        }
                        className="w-full p-2 rounded bg-gray-900"
                      />
                    </div>
                  </div>

                  <label className="block mt-2 mb-2">
                    Recent Events (one per line)
                  </label>
                  <textarea
                    value={(
                      players[activePlayerIndex].recent_events || []
                    ).join("\n")}
                    onChange={(e) =>
                      updatePlayerField(
                        activePlayerIndex,
                        "recent_events",
                        e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean)
                      )
                    }
                    className="w-full p-2 rounded bg-gray-900 h-20"
                  />

                  <label className="block mt-2 mb-2">Strategy</label>
                  <input
                    value={players[activePlayerIndex].strategy || ""}
                    onChange={(e) =>
                      updatePlayerField(
                        activePlayerIndex,
                        "strategy",
                        e.target.value
                      )
                    }
                    className="w-full p-2 rounded bg-gray-900"
                  />

                  {/* IMAGE EDIT CONTROLS */}
                  <div
                    style={{
                      marginTop: 12,
                      padding: 12,
                      background: "rgba(255,255,255,0.02)",
                      borderRadius: 8,
                    }}
                  >
                    <h4 className="font-semibold">Image Controls & Viewport</h4>

                    <div
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                        marginTop: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      {/* Left: editable viewport preview (draggable) */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "center",
                          }}
                        >
                          <div style={{ fontSize: 12 }}>Viewport</div>
                          <div
                            style={{
                              marginLeft: 6,
                              color: "rgba(255,255,255,0.6)",
                              fontSize: 11,
                            }}
                          >
                            Drag to adjust
                          </div>
                        </div>

                        <EditableViewport
                          player={players[activePlayerIndex]}
                          onEdit={(v) => updateImageEdit(activePlayerIndex, v)}
                        />

                        {/* Preset buttons */}
                        <div
                          style={{
                            display: "flex",
                            gap: 6,
                            flexWrap: "wrap",
                            maxWidth: 280,
                          }}
                        >
                          <button
                            onClick={() =>
                              applyPreset(activePlayerIndex, "1:1")
                            }
                            className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-xs"
                          >
                            Square
                          </button>
                          <button
                            onClick={() =>
                              applyPreset(activePlayerIndex, "circle")
                            }
                            className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-xs"
                          >
                            Circle
                          </button>
                          <button
                            onClick={() =>
                              applyPreset(activePlayerIndex, "3:4")
                            }
                            className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-xs"
                          >
                            3:4
                          </button>
                          <button
                            onClick={() =>
                              applyPreset(activePlayerIndex, "9:16")
                            }
                            className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-xs"
                          >
                            9:16
                          </button>
                          <button
                            onClick={() =>
                              applyPreset(activePlayerIndex, "16:9")
                            }
                            className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-xs"
                          >
                            16:9
                          </button>
                          <button
                            onClick={() =>
                              applyPreset(activePlayerIndex, "free")
                            }
                            className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-xs"
                          >
                            Free
                          </button>
                        </div>
                      </div>

                      {/* Right: sliders + other image controls */}
                      <div style={{ flex: 1, minWidth: 250 }}>
                        <div style={{ marginBottom: 8 }}>
                          <label className="text-sm">
                            Zoom:{" "}
                            {Math.round(
                              (players[activePlayerIndex].imageEdit?.scale ||
                                1) * 100
                            )}
                            %
                          </label>
                          <input
                            type="range"
                            min={0.5}
                            max={3}
                            step={0.01}
                            value={safeNum(
                              players[activePlayerIndex].imageEdit?.scale,
                              1
                            )}
                            onChange={(e) =>
                              updateImageEdit(activePlayerIndex, {
                                scale: parseFloat(e.target.value),
                              })
                            }
                            className="w-full"
                          />
                        </div>

                        <div style={{ marginBottom: 8 }}>
                          <label className="text-sm">
                            Offset X:{" "}
                            {Math.round(
                              safeNum(
                                players[activePlayerIndex].imageEdit?.offsetX,
                                0
                              )
                            )}
                            px
                          </label>
                          <input
                            type="range"
                            min={-400}
                            max={400}
                            value={safeNum(
                              players[activePlayerIndex].imageEdit?.offsetX,
                              0
                            )}
                            onChange={(e) =>
                              updateImageEdit(activePlayerIndex, {
                                offsetX: parseInt(e.target.value, 10),
                              })
                            }
                            className="w-full"
                          />
                        </div>

                        <div style={{ marginBottom: 8 }}>
                          <label className="text-sm">
                            Offset Y:{" "}
                            {Math.round(
                              safeNum(
                                players[activePlayerIndex].imageEdit?.offsetY,
                                0
                              )
                            )}
                            px
                          </label>
                          <input
                            type="range"
                            min={-400}
                            max={400}
                            value={safeNum(
                              players[activePlayerIndex].imageEdit?.offsetY,
                              0
                            )}
                            onChange={(e) =>
                              updateImageEdit(activePlayerIndex, {
                                offsetY: parseInt(e.target.value, 10),
                              })
                            }
                            className="w-full"
                          />
                        </div>

                        <div
                          style={{ display: "flex", gap: 8, marginBottom: 12 }}
                        >
                          <button
                            onClick={() => resetImageEdit(activePlayerIndex)}
                            className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-sm"
                          >
                            Reset
                          </button>
                          <button
                            onClick={() =>
                              updateImageEdit(activePlayerIndex, {
                                fit:
                                  players[activePlayerIndex].imageEdit?.fit ===
                                  "cover"
                                    ? "contain"
                                    : "cover",
                              })
                            }
                            className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-sm"
                          >
                            Fit:{" "}
                            {players[activePlayerIndex].imageEdit?.fit ||
                              "cover"}
                          </button>
                        </div>

                        <hr
                          style={{
                            margin: "12px 0",
                            border: "none",
                            borderTop: "1px solid rgba(255,255,255,0.06)",
                          }}
                        />

                        {/* Viewport sliders */}
                        <div>
                          <label className="text-sm">
                            Viewport width:{" "}
                            {safeNum(
                              players[activePlayerIndex].imageEdit?.viewport
                                ?.width,
                              120
                            )}
                            px
                          </label>
                          <input
                            type="range"
                            min={80}
                            max={400}
                            value={safeNum(
                              players[activePlayerIndex].imageEdit?.viewport
                                ?.width,
                              120
                            )}
                            onChange={(e) => {
                              const currentViewport = players[activePlayerIndex]
                                .imageEdit?.viewport || {
                                width: 120,
                                height: 120,
                                radius: 12,
                              };
                              updateImageEdit(activePlayerIndex, {
                                viewport: {
                                  ...currentViewport,
                                  width: +e.target.value,
                                },
                              });
                            }}
                            className="w-full"
                          />

                          <label className="text-sm" style={{ marginTop: 8 }}>
                            Viewport height:{" "}
                            {safeNum(
                              players[activePlayerIndex].imageEdit?.viewport
                                ?.height,
                              120
                            )}
                            px
                          </label>
                          <input
                            type="range"
                            min={80}
                            max={400}
                            value={safeNum(
                              players[activePlayerIndex].imageEdit?.viewport
                                ?.height,
                              120
                            )}
                            onChange={(e) => {
                              const currentViewport = players[activePlayerIndex]
                                .imageEdit?.viewport || {
                                width: 120,
                                height: 120,
                                radius: 12,
                              };
                              updateImageEdit(activePlayerIndex, {
                                viewport: {
                                  ...currentViewport,
                                  height: +e.target.value,
                                },
                              });
                            }}
                            className="w-full"
                          />

                          <label className="text-sm" style={{ marginTop: 8 }}>
                            Border radius:{" "}
                            {safeNum(
                              players[activePlayerIndex].imageEdit?.viewport
                                ?.radius,
                              12
                            )}
                            px
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={200}
                            value={safeNum(
                              players[activePlayerIndex].imageEdit?.viewport
                                ?.radius,
                              12
                            )}
                            onChange={(e) => {
                              const currentViewport = players[activePlayerIndex]
                                .imageEdit?.viewport || {
                                width: 120,
                                height: 120,
                                radius: 12,
                              };
                              updateImageEdit(activePlayerIndex, {
                                viewport: {
                                  ...currentViewport,
                                  radius: +e.target.value,
                                },
                              });
                            }}
                            className="w-full"
                          />

                          {/* PHOTO GAP sliders - four sides */}
                          <div style={{ marginTop: 12 }}>
                            <h5 className="text-sm font-semibold mb-2">
                              Photo Gap (Padding)
                            </h5>
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 8,
                              }}
                            >
                              <div>
                                <label className="text-xs">
                                  Top:{" "}
                                  {safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.top,
                                    8
                                  )}
                                  px
                                </label>
                                <input
                                  type="range"
                                  min={-30}
                                  max={80}
                                  value={safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.top,
                                    8
                                  )}
                                  onChange={(e) => {
                                    const current = players[activePlayerIndex]
                                      .imageEdit?.photoGap || {
                                      top: 8,
                                      right: 12,
                                      bottom: 12,
                                      left: 8,
                                    };
                                    updateImageEdit(activePlayerIndex, {
                                      photoGap: {
                                        ...current,
                                        top: +e.target.value,
                                      },
                                    });
                                  }}
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <label className="text-xs">
                                  Right:{" "}
                                  {safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.right,
                                    12
                                  )}
                                  px
                                </label>
                                <input
                                  type="range"
                                  min={-30}
                                  max={80}
                                  value={safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.right,
                                    12
                                  )}
                                  onChange={(e) => {
                                    const current = players[activePlayerIndex]
                                      .imageEdit?.photoGap || {
                                      top: 8,
                                      right: 12,
                                      bottom: 12,
                                      left: 8,
                                    };
                                    updateImageEdit(activePlayerIndex, {
                                      photoGap: {
                                        ...current,
                                        right: +e.target.value,
                                      },
                                    });
                                  }}
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <label className="text-xs">
                                  Bottom:{" "}
                                  {safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.bottom,
                                    12
                                  )}
                                  px
                                </label>
                                <input
                                  type="range"
                                  min={-30}
                                  max={80}
                                  value={safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.bottom,
                                    12
                                  )}
                                  onChange={(e) => {
                                    const current = players[activePlayerIndex]
                                      .imageEdit?.photoGap || {
                                      top: 8,
                                      right: 12,
                                      bottom: 12,
                                      left: 8,
                                    };
                                    updateImageEdit(activePlayerIndex, {
                                      photoGap: {
                                        ...current,
                                        bottom: +e.target.value,
                                      },
                                    });
                                  }}
                                  className="w-full"
                                />
                              </div>
                              <div>
                                <label className="text-xs">
                                  Left:{" "}
                                  {safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.left,
                                    8
                                  )}
                                  px
                                </label>
                                <input
                                  type="range"
                                  min={-30}
                                  max={80}
                                  value={safeNum(
                                    players[activePlayerIndex].imageEdit
                                      ?.photoGap?.left,
                                    8
                                  )}
                                  onChange={(e) => {
                                    const current = players[activePlayerIndex]
                                      .imageEdit?.photoGap || {
                                      top: 8,
                                      right: 12,
                                      bottom: 12,
                                      left: 8,
                                    };
                                    updateImageEdit(activePlayerIndex, {
                                      photoGap: {
                                        ...current,
                                        left: +e.target.value,
                                      },
                                    });
                                  }}
                                  className="w-full"
                                />
                              </div>
                            </div>
                            <div
                              style={{ marginTop: 6, display: "flex", gap: 6 }}
                            >
                              <button
                                onClick={() =>
                                  updateImageEdit(activePlayerIndex, {
                                    photoGap: 12,
                                  })
                                }
                                className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-xs"
                              >
                                All: 12px
                              </button>
                              <button
                                onClick={() =>
                                  updateImageEdit(activePlayerIndex, {
                                    photoGap: 0,
                                  })
                                }
                                className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-xs"
                              >
                                All: 0
                              </button>
                            </div>
                          </div>

                          {/* CONTAINER OFFSET (move whole image box) */}
                          <div style={{ marginTop: 12 }}>
                            <hr
                              style={{
                                margin: "12px 0",
                                border: "none",
                                borderTop: "1px solid rgba(255,255,255,0.06)",
                              }}
                            />
                            <h5 className="text-sm font-semibold mb-2">
                              Container Position
                            </h5>

                            <label className="text-sm">
                              Container X:{" "}
                              {safeNum(
                                players[activePlayerIndex].imageEdit
                                  ?.containerOffset?.x,
                                0
                              )}
                              px
                            </label>
                            <input
                              type="range"
                              min={-300}
                              max={300}
                              value={safeNum(
                                players[activePlayerIndex].imageEdit
                                  ?.containerOffset?.x,
                                0
                              )}
                              onChange={(e) => {
                                const currentY = safeNum(
                                  players[activePlayerIndex].imageEdit
                                    ?.containerOffset?.y,
                                  0
                                );
                                updateImageEdit(activePlayerIndex, {
                                  containerOffset: {
                                    x: +e.target.value,
                                    y: currentY,
                                  },
                                });
                              }}
                              className="w-full"
                            />

                            <label className="text-sm" style={{ marginTop: 8 }}>
                              Container Y:{" "}
                              {safeNum(
                                players[activePlayerIndex].imageEdit
                                  ?.containerOffset?.y,
                                0
                              )}
                              px
                            </label>
                            <input
                              type="range"
                              min={-300}
                              max={300}
                              value={safeNum(
                                players[activePlayerIndex].imageEdit
                                  ?.containerOffset?.y,
                                0
                              )}
                              onChange={(e) => {
                                const currentX = safeNum(
                                  players[activePlayerIndex].imageEdit
                                    ?.containerOffset?.x,
                                  0
                                );
                                updateImageEdit(activePlayerIndex, {
                                  containerOffset: {
                                    x: currentX,
                                    y: +e.target.value,
                                  },
                                });
                              }}
                              className="w-full"
                            />

                            <div
                              style={{ marginTop: 8, display: "flex", gap: 6 }}
                            >
                              <button
                                onClick={() =>
                                  updateImageEdit(activePlayerIndex, {
                                    containerOffset: { x: 0, y: 0 },
                                  })
                                }
                                className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-xs"
                              >
                                Reset
                              </button>
                              <button
                                onClick={() => {
                                  const v = players[activePlayerIndex].imageEdit
                                    ?.containerOffset || { x: 0, y: 0 };
                                  updateImageEdit(activePlayerIndex, {
                                    containerOffset: {
                                      x: Math.round(v.x / 2),
                                      y: Math.round(v.y / 2),
                                    },
                                  });
                                }}
                                className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-xs"
                              >
                                Half
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* END IMAGE EDIT CONTROLS */}
                </div>

                <div className="col-span-12 mt-2">
                  <h4 className="font-semibold mb-2">Relationships</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.keys(players).map((kidx) => {
                      const idx = +kidx;
                      if (idx === activePlayerIndex) return null;
                      const other =
                        players[idx].player_name || `Player ${idx + 1}`;
                      const currentVal =
                        (players[activePlayerIndex].relationships &&
                          players[activePlayerIndex].relationships[other]) ||
                        50;
                      return (
                        <div key={idx} className="bg-gray-900 p-2 rounded">
                          <label className="block mb-1 text-sm">
                            {other}: {currentVal}
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={currentVal}
                            onChange={(e) =>
                              updateRelationship(
                                activePlayerIndex,
                                other,
                                +e.target.value
                              )
                            }
                            className="w-full"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div>No player selected</div>
            )}
          </div>

          {/* Rendered cards */}
          <div className="bg-gray-800 p-4 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Rendered Cards</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => downloadAll()}
                  className="px-3 py-1 rounded bg-yellow-600 hover:bg-yellow-700 text-black font-semibold"
                >
                  Download All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {players.map((p, i) => {
                const containerOffsetX = safeNum(
                  p.imageEdit?.containerOffset?.x,
                  0
                );
                const containerOffsetY = safeNum(
                  p.imageEdit?.containerOffset?.y,
                  0
                );

                return (
                  <div key={i} className="flex flex-col items-start gap-2">
                    <div
                      ref={(el) => (cardsRef.current[i] = el)}
                      style={{
                        width: customStyle.cardWidth,
                        borderRadius: customStyle.borderRadius,
                        fontSize: customStyle.fontSize,
                      }}
                      className={`p-4 ${defaultThemes[selectedTheme].bg} ${
                        customStyle.boxShadow ? "shadow-2xl" : ""
                      }`}
                    >
                      <div
                        style={{
                          borderRadius: customStyle.borderRadius - 4,
                          overflow: "hidden",
                          border: `3px solid ${defaultThemes[selectedTheme].accent}`,
                        }}
                      >
                        {/* image row with four-side gap applied */}
                        <div
                          style={{
                            display: "flex",
                            gap: 12,
                            marginBottom: safeNum(
                              p.imageEdit?.photoGap?.bottom,
                              12
                            ),
                          }}
                        >
                          <div
                            style={{
                              width: safeNum(p.imageEdit?.viewport?.width, 120),
                              height: safeNum(
                                p.imageEdit?.viewport?.height,
                                120
                              ),
                              overflow: "hidden",
                              borderRadius: safeNum(
                                p.imageEdit?.viewport?.radius,
                                12
                              ),
                              flex: "0 0 auto",
                              background: "#000",
                              paddingTop: safeNum(
                                p.imageEdit?.photoGap?.top,
                                8
                              ),
                              paddingRight: safeNum(
                                p.imageEdit?.photoGap?.right,
                                12
                              ),
                              paddingLeft: safeNum(
                                p.imageEdit?.photoGap?.left,
                                8
                              ),
                              boxSizing: "content-box",
                              transform: `translate(${containerOffsetX}px, ${containerOffsetY}px)`,
                              transition: "transform 0.08s linear",
                            }}
                          >
                            <ImageViewport player={p} />
                          </div>

                          <div style={{ padding: 12, color: "#fff", flex: 1 }}>
                            <h3
                              style={{
                                fontSize: "1.15rem",
                                fontWeight: 700,
                                color: defaultThemes[selectedTheme].accent,
                              }}
                            >
                              {p.player_name}
                            </h3>
                            {showSections.mood && (
                              <div style={{ marginTop: 6 }}>
                                <strong>Mood:</strong> {p.current_mood}
                              </div>
                            )}
                            {showSections.personality && (
                              <div style={{ marginTop: 6 }}>
                                <strong>Personality:</strong>{" "}
                                {(p.personality || []).join(", ")}
                              </div>
                            )}
                            {showSections.strategy && (
                              <div style={{ marginTop: 6 }}>
                                <em>{p.strategy}</em>
                              </div>
                            )}
                          </div>
                        </div>

                        <div
                          style={{
                            padding: 12,
                            background: "rgba(0,0,0,0.35)",
                          }}
                        >
                          {showSections.strengths && (
                            <div>
                              <strong>Strengths:</strong>{" "}
                              {(p.strengths || []).join(", ")}
                            </div>
                          )}
                          {showSections.weaknesses && (
                            <div style={{ marginTop: 6 }}>
                              <strong>Weaknesses:</strong>{" "}
                              {(p.weaknesses || []).join(", ")}
                            </div>
                          )}

                          {showSections.relationships && (
                            <div style={{ marginTop: 8 }}>
                              <strong>Relationships</strong>
                              <div
                                style={{
                                  display: "flex",
                                  gap: 8,
                                  marginTop: 6,
                                  flexWrap: "wrap",
                                }}
                              >
                                {Object.entries(p.relationships || {}).map(
                                  ([name, val]) => (
                                    <div key={name} style={{ minWidth: 120 }}>
                                      <div
                                        style={{
                                          display: "flex",
                                          justifyContent: "space-between",
                                        }}
                                      >
                                        <span>{name}</span>
                                        <span>{val}</span>
                                      </div>
                                      <div
                                        style={{
                                          height: 8,
                                          background: "rgba(255,255,255,0.15)",
                                          borderRadius: 6,
                                        }}
                                      >
                                        <div
                                          style={{
                                            width: `${val}%`,
                                            height: "100%",
                                            background:
                                              defaultThemes[selectedTheme]
                                                .accent,
                                            borderRadius: 6,
                                          }}
                                        />
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                          {showSections.events && (
                            <div style={{ marginTop: 8 }}>
                              <strong>Recent Events</strong>
                              <ul style={{ marginTop: 6, paddingLeft: 20 }}>
                                {(p.recent_events || [])
                                  .slice(0, 3)
                                  .map((ev, idx) => (
                                    <li key={idx}>{ev}</li>
                                  ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => downloadCard(i)}
                        className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(JSON.stringify(p));
                          alert("Player JSON copied");
                        }}
                        className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600"
                      >
                        Copy JSON
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /* ---------- preset helper (inside component scope) ---------- */
  function applyPreset(idx, preset) {
    const presets = {
      "1:1": { width: 160, height: 160, radius: 16 },
      circle: { width: 160, height: 160, radius: 9999 },
      "3:4": { width: 140, height: 186, radius: 12 },
      "9:16": { width: 120, height: 213, radius: 12 },
      "16:9": { width: 220, height: 124, radius: 8 },
      free: null,
    };
    const p = presets[preset];
    if (p === null)
      return updateImageEdit(idx, {
        viewport: {
          width: safeNum(players[idx].imageEdit?.viewport?.width, 120),
          height: safeNum(players[idx].imageEdit?.viewport?.height, 120),
          radius: safeNum(players[idx].imageEdit?.viewport?.radius, 12),
        },
      });
    updateImageEdit(idx, { viewport: p });
  }
}

/* ------------------ ImageViewport component ------------------ */
function ImageViewport({ player }) {
  const edit = player.imageEdit || {};
  const viewport = edit.viewport || { width: 120, height: 120, radius: 12 };
  const scale = safeNumLocal(edit.scale, 1);
  const offsetX = safeNumLocal(edit.offsetX, 0);
  const offsetY = safeNumLocal(edit.offsetY, 0);
  const fit = edit.fit || "cover";

  const transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale}) translate(-50%, -50%)`;

  const imgStyle = {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform,
    transformOrigin: "center center",
    objectFit: fit === "cover" ? "cover" : "contain",
    minWidth: fit === "cover" ? "120%" : "0%",
    minHeight: fit === "cover" ? "120%" : "0%",
    width: fit === "contain" ? "100%" : "auto",
    height: fit === "contain" ? "100%" : "auto",
    maxWidth: "none",
    maxHeight: "none",
    willChange: "transform",
    display: "block",
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <img src={player.avatar} alt="avatar" style={imgStyle} />
    </div>
  );
}

/* ------------------ EditableViewport (draggable with mode toggle) ------------------ */
function EditableViewport({ player, onEdit }) {
  const edit = player.imageEdit || {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    fit: "cover",
    viewport: { width: 120, height: 120, radius: 12 },
    containerOffset: { x: 0, y: 0 },
  };
  const viewport = edit.viewport || { width: 120, height: 120, radius: 12 };
  const [dragging, setDragging] = useState(false);
  const [mode, setMode] = useState("pan");
  const startRef = useRef(null);

  useEffect(() => {
    function onMove(e) {
      if (!dragging || !startRef.current) return;
      const { startX, startY, startOffsetX, startOffsetY } = startRef.current;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const dx = clientX - startX;
      const dy = clientY - startY;
      if (mode === "pan") {
        const newOffsetX = startOffsetX + dx;
        const newOffsetY = startOffsetY + dy;
        onEdit({
          offsetX: Math.round(newOffsetX),
          offsetY: Math.round(newOffsetY),
        });
      } else {
        const newX = startOffsetX + dx;
        const newY = startOffsetY + dy;
        onEdit({
          containerOffset: { x: Math.round(newX), y: Math.round(newY) },
        });
      }
    }
    function onUp() {
      setDragging(false);
      startRef.current = null;
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [dragging, mode, onEdit]);

  function onPointerDown(e) {
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDragging(true);
    if (mode === "pan") {
      startRef.current = {
        startX: clientX,
        startY: clientY,
        startOffsetX: edit.offsetX || 0,
        startOffsetY: edit.offsetY || 0,
      };
    } else {
      startRef.current = {
        startX: clientX,
        startY: clientY,
        startOffsetX: edit.containerOffset?.x || 0,
        startOffsetY: edit.containerOffset?.y || 0,
      };
    }
  }

  const wrapStyle = {
    width: viewport.width,
    height: viewport.height,
    borderRadius: viewport.radius,
    overflow: "hidden",
    border: "2px dashed rgba(255,255,255,0.2)",
    background: "#000",
    cursor: dragging ? "grabbing" : "grab",
    position: "relative",
    transform: `translate(${edit.containerOffset?.x || 0}px, ${
      edit.containerOffset?.y || 0
    }px)`,
  };

  const scale = safeNumLocal(edit.scale, 1);
  const transform = `translate(${safeNumLocal(
    edit.offsetX,
    0
  )}px, ${safeNumLocal(
    edit.offsetY,
    0
  )}px) scale(${scale}) translate(-50%, -50%)`;
  const fit = edit.fit || "cover";
  const imgStyle = {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform,
    transformOrigin: "center center",
    width: fit === "contain" ? "100%" : "auto",
    height: fit === "contain" ? "100%" : "auto",
    minWidth: fit === "cover" ? "120%" : "0",
    minHeight: fit === "cover" ? "120%" : "0",
    objectFit: fit === "cover" ? "cover" : "contain",
    willChange: "transform",
    display: "block",
  };

  return (
    <div style={{ display: "inline-block" }}>
      <div
        style={{
          display: "flex",
          gap: 6,
          alignItems: "center",
          marginBottom: 6,
        }}
      >
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}>
          Drag Mode:
        </div>
        <button
          onClick={() => setMode("pan")}
          className={`px-2 py-1 rounded text-xs ${
            mode === "pan" ? "bg-indigo-600" : "bg-gray-700 hover:bg-gray-600"
          }`}
        >
          Pan
        </button>
        <button
          onClick={() => setMode("move")}
          className={`px-2 py-1 rounded text-xs ${
            mode === "move" ? "bg-indigo-600" : "bg-gray-700 hover:bg-gray-600"
          }`}
        >
          Move
        </button>
      </div>

      <div
        style={wrapStyle}
        onMouseDown={onPointerDown}
        onTouchStart={onPointerDown}
      >
        <img src={player.avatar} alt="avatar" style={imgStyle} />
      </div>
    </div>
  );
}

/* ------------------ small helper ------------------ */
function safeNumLocal(v, def = 0) {
  return typeof v === "number" && !isNaN(v) ? v : def;
}
