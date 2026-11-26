// src/services/QuantumService.js

export class QuantumService {
  static async getQuantumProperties(moleculeName, moleculeData) {
    // Simulate loading time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Check for pre-calculated data
    const knownMolecule = this.getKnownMoleculeData(moleculeName);
    if (knownMolecule) {
      return knownMolecule;
    }
    
    // Generate procedural data based on molecular structure
    return this.generateProceduralQuantumData(moleculeData);
  }
  
  static getKnownMoleculeData(name) {
    const normalizedName = name.toLowerCase().trim();
    
    // Pre-calculated data for common molecules
    const knownMolecules = {
      'caffeine': {
        electronDensity: this.generateElectronDensity(20, 0.8, 2.5),
        molecularOrbitals: this.generateOrbitals(6, 2.8),
        energyLevels: {
          levels: [-12.5, -11.2, -9.8, -8.3, -7.4, -6.1, -5.3, -4.2, -3.1, -1.8]
        }
      },
      'aspirin': {
        electronDensity: this.generateElectronDensity(18, 0.75, 2.2),
        molecularOrbitals: this.generateOrbitals(8, 2.5),
        energyLevels: {
          levels: [-11.8, -10.5, -9.2, -8.0, -7.1, -6.3, -5.2, -4.5, -3.8, -2.2]
        }
      },
      'water': {
        electronDensity: this.generateElectronDensity(8, 0.6, 1.4),
        molecularOrbitals: this.generateOrbitals(4, 1.2),
        energyLevels: {
          levels: [-12.8, -9.5, -7.2, -5.1]
        }
      }
    };
    
    return knownMolecules[normalizedName] || null;
  }
  
  static generateProceduralQuantumData(moleculeData) {
    // Count atoms to determine complexity
    const atomCount = moleculeData?.atoms?.length || 10;
    
    return {
      electronDensity: this.generateElectronDensity(atomCount, 0.7, atomCount * 0.25),
      molecularOrbitals: this.generateOrbitals(Math.ceil(atomCount / 2), atomCount * 0.2),
      energyLevels: {
        levels: this.generateEnergyLevels(atomCount)
      }
    };
  }
  
  // Generate simulated electron density data
  static generateElectronDensity(complexity, threshold, size) {
    const resolution = 16; // Grid resolution
    const grid = [];
    const values = [];
    
    // Create 3D grid
    for (let x = 0; x < resolution; x++) {
      for (let y = 0; y < resolution; y++) {
        for (let z = 0; z < resolution; z++) {
          // Normalize coordinates to [-size, size]
          const nx = (x / resolution) * 2 * size - size;
          const ny = (y / resolution) * 2 * size - size;
          const nz = (z / resolution) * 2 * size - size;
          
          grid.push([nx, ny, nz]);
          
          // Simulate electron density with perlin noise-like function
          const distance = Math.sqrt(nx*nx + ny*ny + nz*nz);
          const base = Math.max(0, 1 - distance / size);
          
          // Add some noise based on position
          const noise = 0.4 * Math.sin(nx * 5) * Math.cos(ny * 3) * Math.sin(nz * 4);
          values.push(base * (1 + noise) * (complexity / 10));
        }
      }
    }
    
    return {
      grid,
      values,
      threshold,
      complexity
    };
  }
  
  // Generate orbital data
  static generateOrbitals(count, size) {
    const orbitals = {};
    
    for (let i = 0; i < count; i++) {
      const id = `orbital_${i}`;
      const energy = -10 + i * 1.5;
      
      orbitals[id] = {
        energy,
        size: size * (0.7 + Math.random() * 0.6),
        phase: Math.random() > 0.5 ? 1 : -1,
        angular: i % 3, // 0: s-like, 1: p-like, 2: d-like
        occupancy: i < count - 2 ? 2 : (i < count - 1 ? 1 : 0) // Fill orbitals
      };
    }
    
    return {
      homo: orbitals[`orbital_${count - 2}`] || orbitals[`orbital_0`],
      lumo: orbitals[`orbital_${count - 1}`] || orbitals[`orbital_0`],
      all: orbitals
    };
  }
  
  // Generate energy levels
  static generateEnergyLevels(atomCount) {
    const levelCount = Math.ceil(atomCount * 0.8);
    const levels = [];
    
    // Generate decreasing energy levels
    let energy = -12 - Math.random() * 2;
    for (let i = 0; i < levelCount; i++) {
      levels.push(energy);
      // Energy gaps get smaller at higher energies
      const gap = 0.8 + Math.random() * 1.2;
      energy += gap;
    }
    
    return levels;
  }
}