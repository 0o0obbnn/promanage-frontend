# Login Background Polish: 3D Kanban Connection Points

## 1. Goal
Add subtle "connection points" (pulsing nodes) between the ghost cards in the 3D Kanban background of the Login page to enhance the technical "protocol" aesthetic.

## 2. Technical Direction

### 2.1 Markup Changes (`src/views/auth/Login.vue`)
- Insert `<div class="kanban-connector"></div>` between `kanban-card-ghost` elements within the `kanban-column-ghost` containers.
- We will place them in the 20px gap between cards.

```html
<div v-for="i in 5" :key="i" class="kanban-column-ghost">
  <template v-for="j in 3" :key="j">
    <div class="kanban-card-ghost"></div>
    <div v-if="j < 3" class="kanban-connector"></div>
  </template>
</div>
```

### 2.2 Styling (`src/views/auth/Login.vue`)
- **Connector Element**:
  - Size: 4px x 4px.
  - Shape: Circular (`border-radius: 50%`).
  - Color: `var(--tactical-cyan)` (or `#0ea5e9`).
  - Glow: `box-shadow: 0 0 10px var(--tactical-cyan)`.
  - Alignment: `align-self: center`.
- **Animation**:
  - Name: `pulse-light`.
  - Duration: 2s.
  - Timing: `infinite ease-in-out`.
  - Effect: Scale from 1 to 1.5, opacity from 0.3 to 1.0, and enhanced shadow at peak.

```scss
.kanban-connector {
  width: 4px;
  height: 4px;
  background: var(--tactical-cyan);
  border-radius: 50%;
  align-self: center;
  box-shadow: 0 0 8px var(--tactical-cyan);
  animation: pulse-light 2s infinite ease-in-out;
  z-index: 2;
}

@keyframes pulse-light {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.5);
    opacity: 1;
    box-shadow: 0 0 15px var(--tactical-cyan);
  }
}
```

## 3. Success Criteria
- The background feels more "connected" and alive.
- The pulse is subtle and doesn't distract from the login form.
- The animation is perfectly synchronized across all nodes.
