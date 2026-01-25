const path = require('path');
try {
    const resolved = require.resolve('tailwindcss');
    console.log('Resolved tailwindcss at:', resolved);
} catch (e) {
    console.error('Failed to resolve tailwindcss:', e.message);
    console.log('Search paths:', module.paths);
}
