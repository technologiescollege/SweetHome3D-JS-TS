/*
 * PlanZoomControl.js — plan zoom slider for Sweet Home 3D JS.
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 * electroBlockly / ASTUCE adaptations Copyright (C) 2026 ASTUCE (Sébastien Canet)
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 */

const SLIDER_MAX = 1000;

/**
 * Maps a plan scale to the logarithmic slider range.
 * @param {number} scale
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function scaleToSlider(scale, min, max) {
  const safe = Math.min(max, Math.max(min, scale));
  return Math.round(SLIDER_MAX * Math.log(safe / min) / Math.log(max / min));
}

/**
 * Maps a slider value back to a plan scale.
 * @param {string|number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function sliderToScale(value, min, max) {
  const t = Math.min(SLIDER_MAX, Math.max(0, Number(value))) / SLIDER_MAX;
  return min * Math.pow(max / min, t);
}

/**
 * Formats a plan scale for the visible percent label.
 * @param {number} scale
 * @returns {string}
 */
function formatScale(scale) {
  return Math.round(scale * 100) + " %";
}

/**
 * Inserts a labeled native range control that sets the plan scale.
 * @param {HTMLElement} toolBar
 * @param {{ getMinimumScale: Function, getMaximumScale: Function, getScale: Function, setScale: Function, addPropertyChangeListener: Function }} planController
 */
export function installPlanZoomControl(toolBar, planController) {
  if (!toolBar || !planController || document.getElementById("plan-zoom-control")) {
    return;
  }

  const min = planController.getMinimumScale();
  const max = planController.getMaximumScale();

  const wrap = document.createElement("div");
  wrap.id = "plan-zoom-control";
  wrap.className = "plan-zoom-control";

  const label = document.createElement("label");
  label.htmlFor = "plan-zoom-slider";
  label.textContent = "Zoom";

  const slider = document.createElement("input");
  slider.type = "range";
  slider.id = "plan-zoom-slider";
  slider.min = "0";
  slider.max = String(SLIDER_MAX);
  slider.step = "1";
  slider.setAttribute("aria-label", "Zoom du plan");

  const output = document.createElement("output");
  output.id = "plan-zoom-value";
  output.setAttribute("for", "plan-zoom-slider");

  wrap.append(label, slider, output);

  // Keep the zoom control after the action buttons so the toolbar stays left-aligned.
  const levelSelector = document.getElementById("level-selector");
  if (levelSelector && levelSelector.parentNode === toolBar) {
    toolBar.insertBefore(wrap, levelSelector);
  } else {
    toolBar.appendChild(wrap);
  }

  const syncFromPlan = () => {
    const scale = planController.getScale();
    slider.value = String(scaleToSlider(scale, min, max));
    const text = formatScale(scale);
    output.value = text;
    output.textContent = text;
    slider.setAttribute("aria-valuetext", text);
  };

  slider.addEventListener("input", () => {
    planController.setScale(sliderToScale(slider.value, min, max));
    syncFromPlan();
  });

  planController.addPropertyChangeListener("SCALE", syncFromPlan);
  syncFromPlan();
}
