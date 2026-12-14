/* 时间：2026-12-07 | 大模型：Codex（GPT-6） */
import {xtx_q,xtx_num,xtx_category} from './xtx_shared.js';

function xtx_canvas(xtx_target) {
  const {width:xtx_width,height:xtx_height} = xtx_target.getBoundingClientRect();
  const xtx_scale = Math.min(devicePixelRatio || 1,3);
  if (!xtx_width || !xtx_height) return null;
  const xtx_pixelW = Math.round(xtx_width*xtx_scale);
  const xtx_pixelH = Math.round(xtx_height*xtx_scale);
  if (xtx_target.width !== xtx_pixelW || xtx_target.height !== xtx_pixelH) {
    xtx_target.width = xtx_pixelW;
    xtx_target.height = xtx_pixelH;
  }
  const xtx_ctx = xtx_target.getContext('2d');
  if (!xtx_ctx) return null;
  xtx_ctx.setTransform(xtx_scale,0,0,xtx_scale,0,0);
  xtx_ctx.clearRect(0,0,xtx_width,xtx_height);
  return {context:xtx_ctx,width:xtx_width,height:xtx_height};
}

function xtx_bounds(xtx_series) {
  const xtx_min = Math.min(...xtx_series);
  const xtx_max = Math.max(...xtx_series);
  const xtx_pad = Math.max((xtx_max-xtx_min)*.14,xtx_max*.002,0.01);
  return [xtx_min-xtx_pad,xtx_max+xtx_pad];
}
function xtx_trace(xtx_ctx,xtx_points) {
  xtx_ctx.beginPath();
  xtx_ctx.moveTo(...xtx_points[0]);
  for (const xtx_point of xtx_points.slice(1)) xtx_ctx.lineTo(...xtx_point);
}
export function xtx_lineChart(xtx_wrap,{compact:xtx_compact = false} = {}) {
  const xtx_style = getComputedStyle(xtx_wrap);
  const xtx_color = xtx_style.getPropertyValue('--xtx_red').trim();
  const xtx_target = xtx_q('canvas',xtx_wrap);
  const xtx_tip = xtx_q('.xtx_chart_tip',xtx_wrap);
  const xtx_empty = xtx_q('.xtx_chart_empty',xtx_wrap);
  let xtx_history = [];
  let xtx_hover = -1;
  let xtx_frame = 0;
  let xtx_progress = 1;
  let xtx_extent = [0,1];

  function xtx_draw() {
    const xtx_view = xtx_canvas(xtx_target);
    if (!xtx_view || !xtx_history.length) return;
    const {context:xtx_ctx,width:xtx_width,height:xtx_height} = xtx_view;
    const xtx_left = xtx_width < 460 ? 54 : 65;
    const xtx_right = xtx_width-14;
    const xtx_top = 12;
    const xtx_bottom = xtx_height-(xtx_compact ? 24 : 30);
    const xtx_w = Math.max(1,xtx_right-xtx_left);
    const xtx_h = Math.max(1,xtx_bottom-xtx_top);
    xtx_extent = [xtx_left,xtx_w];
    const [xtx_min,xtx_max] = xtx_bounds(xtx_history.map(xtx_day => xtx_day.close));
    const xtx_points = xtx_history.map((xtx_day,xtx_i) => [
      xtx_left+xtx_w*xtx_i/Math.max(1,xtx_history.length-1),
      xtx_top + xtx_h*(xtx_max-xtx_day.close)/(xtx_max-xtx_min)
    ]);
    xtx_ctx.font = "11px Consolas, 'Microsoft YaHei', monospace";
    xtx_ctx.textBaseline = 'middle';
    xtx_ctx.fillStyle = xtx_style.getPropertyValue('--xtx_chart_axis').trim();
    xtx_ctx.strokeStyle = xtx_style.getPropertyValue('--xtx_chart_grid').trim();
    xtx_ctx.lineWidth = 1;
    const xtx_gridSteps = xtx_compact ? 2 : 4;
    for (let xtx_i=0;xtx_i<=xtx_gridSteps;xtx_i+=1) {
      const xtx_y = xtx_top+xtx_h*xtx_i/xtx_gridSteps;
      xtx_ctx.beginPath();
      xtx_ctx.moveTo(xtx_left,xtx_y);
      xtx_ctx.lineTo(xtx_right,xtx_y);
      xtx_ctx.stroke();
      xtx_ctx.textAlign = 'right';
      xtx_ctx.fillText(xtx_num(xtx_max-(xtx_max-xtx_min)*xtx_i/xtx_gridSteps,xtx_max >= 1000 ? 0 : 2),xtx_left-8,xtx_y);
    }
    const xtx_labels = Math.min(xtx_history.length,xtx_compact ? 3 : xtx_width < 460 ? 4 : 6);
    for (let xtx_i=0;xtx_i<xtx_labels;xtx_i+=1) {
      const xtx_k = Math.round((xtx_history.length-1)*xtx_i/Math.max(1,xtx_labels-1));
      xtx_ctx.textAlign = xtx_i === 0 ? 'left' : xtx_i === xtx_labels-1 ? 'right' : 'center';
      xtx_ctx.fillText(xtx_history[xtx_k].date.slice(5).replace('-','/'),xtx_points[xtx_k][0],xtx_bottom+16);
    }
    if (!xtx_compact) {
      const xtx_volume = Math.max(1,...xtx_history.map(xtx_day => xtx_day.volume));
      xtx_ctx.fillStyle = xtx_style.getPropertyValue('--xtx_chart_volume').trim();
      const xtx_bar = Math.min(11,xtx_w/Math.max(3,xtx_points.length)*.45);
      xtx_points.forEach(([xtx_x],xtx_i) => {
        const xtx_barHeight = 34*xtx_history[xtx_i].volume/xtx_volume;
        xtx_ctx.fillRect(xtx_x-xtx_bar/2,xtx_bottom-xtx_barHeight,xtx_bar,xtx_barHeight);
      });
    }
    xtx_ctx.save();
    xtx_ctx.beginPath();
    xtx_ctx.rect(xtx_left-4,0,xtx_w*xtx_progress+8,xtx_bottom+3);
    xtx_ctx.clip();
    xtx_trace(xtx_ctx,xtx_points);
    xtx_ctx.lineTo(xtx_points.at(-1)[0],xtx_bottom);
    xtx_ctx.lineTo(xtx_left,xtx_bottom);
    xtx_ctx.closePath();
    const xtx_grad = xtx_ctx.createLinearGradient(0,xtx_top,0,xtx_bottom);
    xtx_grad.addColorStop(0,xtx_color + '40');
    xtx_grad.addColorStop(1,xtx_color + '08');
    xtx_ctx.fillStyle = xtx_grad;
    xtx_ctx.fill();
    xtx_trace(xtx_ctx,xtx_points);
    xtx_ctx.strokeStyle = xtx_color;
    xtx_ctx.lineWidth = 2;
    xtx_ctx.lineJoin = 'round';
    xtx_ctx.stroke();
    const [xtx_endX,xtx_endY] = xtx_points.at(-1);
    xtx_ctx.beginPath();
    xtx_ctx.arc(xtx_endX,xtx_endY,3.5,0,Math.PI*2);
    xtx_ctx.fillStyle = xtx_color;
    xtx_ctx.fill();
    xtx_ctx.restore();
    if (xtx_hover < 0 || xtx_hover >= xtx_points.length) return;
    const [xtx_x,xtx_y] = xtx_points[xtx_hover];
    xtx_ctx.strokeStyle = xtx_style.getPropertyValue('--xtx_chart_cursor').trim();
    xtx_ctx.setLineDash([4,4]);
    xtx_ctx.beginPath();
    xtx_ctx.moveTo(xtx_x,xtx_top);
    xtx_ctx.lineTo(xtx_x,xtx_bottom);
    xtx_ctx.stroke();
    xtx_ctx.setLineDash([]);
    xtx_ctx.beginPath();
    xtx_ctx.arc(xtx_x,xtx_y,5,0,Math.PI*2);
    xtx_ctx.fillStyle = xtx_color;
    xtx_ctx.fill();
  }

  xtx_target.addEventListener('pointermove',xtx_event => {
    if (!xtx_history.length) return;
    const [xtx_left,xtx_width] = xtx_extent;
    const xtx_pos = xtx_event.clientX - xtx_target.getBoundingClientRect().left;
    xtx_hover = Math.max(0,Math.min(xtx_history.length-1,Math.round((xtx_pos-xtx_left)/xtx_width*(xtx_history.length-1))));
    const xtx_day = xtx_history[xtx_hover];
    xtx_tip.textContent = xtx_day.date + '　收盘 ' + xtx_num(xtx_day.close) + '　成交量 ' + xtx_num(xtx_day.volume,0);
    xtx_tip.hidden = false;
    xtx_draw();
  });
  xtx_target.addEventListener('pointerleave', () => { xtx_hover = -1; xtx_tip.hidden = true; xtx_draw(); });
  new ResizeObserver(xtx_draw).observe(xtx_target);
  return xtx_series => {
    xtx_history = xtx_series;
    xtx_hover = -1;
    xtx_tip.hidden = true;
    xtx_empty.hidden = Boolean(xtx_series.length);
    cancelAnimationFrame(xtx_frame);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !xtx_series.length) {
      xtx_progress = 1;
      xtx_draw();
      return;
    }
    const xtx_start = performance.now();
    function xtx_animate(xtx_clock) {
      const xtx_t = Math.max(0,Math.min(1,(xtx_clock-xtx_start)/400));
      xtx_progress = 1-(1-xtx_t)**3;
      xtx_draw();
      if (xtx_t < 1) xtx_frame = requestAnimationFrame(xtx_animate);
    }
    xtx_frame = requestAnimationFrame(xtx_animate);
  };
}
export function xtx_bars(xtx_target,xtx_categories) {
  const xtx_view = xtx_canvas(xtx_target);
  if (!xtx_view) return;
  const {context:xtx_ctx,width:xtx_width,height:xtx_height} = xtx_view;
  const xtx_max = Math.max(1,...xtx_categories.map(xtx_item => xtx_item.count));
  const xtx_row = (xtx_height-20)/xtx_categories.length;
  const xtx_style = getComputedStyle(xtx_target);
  const xtx_colors = ['--xtx_red','--xtx_chart_bar_2','--xtx_chart_bar_3','--xtx_chart_bar_4']
    .map(xtx_name => xtx_style.getPropertyValue(xtx_name).trim());
  xtx_ctx.font = '13px Microsoft YaHei, sans-serif';
  xtx_ctx.textBaseline = 'middle';
  xtx_categories.forEach((xtx_item,xtx_i) => {
    const xtx_y = 9+xtx_row*(xtx_i+.5);
    const xtx_bar = (xtx_width-100)*xtx_item.count/xtx_max;
    xtx_ctx.fillStyle = xtx_style.getPropertyValue('--xtx_muted').trim();
    xtx_ctx.fillText(xtx_category[xtx_item.category],4,xtx_y);
    xtx_ctx.fillStyle = xtx_style.getPropertyValue('--xtx_line').trim();
    xtx_ctx.fillRect(51,xtx_y-11,Math.max(0,xtx_width-91),22);
    xtx_ctx.fillStyle = xtx_colors[xtx_i];
    xtx_ctx.fillRect(51,xtx_y-11,Math.max(0,xtx_bar),22);
    xtx_ctx.fillStyle = xtx_style.getPropertyValue('--xtx_text').trim();
    xtx_ctx.fillText(String(xtx_item.count),59+Math.max(0,xtx_bar),xtx_y);
  });
}
