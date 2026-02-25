// Tests for Quantum Entangled Declarations (const[a, b])
// QuantumValue objects are thenable — observe via await.

async function runTests() {
  function assert(condition, message) {
    if (!condition) throw new Error("FAIL: " + message);
  }

  // 1. Values are complementary
  {
    const[a, b];
    const va = await a;
    const vb = await b;
    assert(va + vb === 1, "entangled values must sum to 1");
    assert(va !== vb,     "entangled values must differ");
  }

  // 2. Values are 0 or 1
  {
    const[x, y];
    const vx = await x;
    const vy = await y;
    assert(vx === 0 || vx === 1, "x must be 0 or 1");
    assert(vy === 0 || vy === 1, "y must be 0 or 1");
  }

  // 3. Stable after first observation — re-awaiting returns the same value
  {
    const[p, q];
    const vp1 = await p;
    const vp2 = await p;
    assert(vp1 === vp2, "quantum value must be stable after first observation");
  }

  // 4. Complement observed first still determines primary correctly
  {
    const[m, n];
    const vn = await n; // observe complement first
    const vm = await m;
    assert(vm + vn === 1, "primary is determined by complement's observation");
  }

  // 5. Passable — values can be handed to separate async functions
  {
    const[a, b];
    async function observe(qv) { return await qv; }
    const [va, vb] = await Promise.all([observe(a), observe(b)]);
    assert(va + vb === 1, "entanglement preserved across async boundaries");
  }

  // 6. EPR Experiment — two spatially separated detectors, no classical channel.
  //    Each particle travels to an independent async context. Neither detector
  //    communicates with the other. Anti-correlation is guaranteed by entanglement.
  {
    const[particleAlice, particleBob];

    const detectorAlice = async qubit => await qubit;
    const detectorBob   = async qubit => await qubit;

    const [spinAlice, spinBob] = await Promise.all([
      detectorAlice(particleAlice),
      detectorBob(particleBob),
    ]);

    assert(spinAlice + spinBob === 1,
      "spins anti-correlate across independent detectors without communication");
  }

  // 7. Collapse order independence — the complement particle is measured first.
  //    In a real Bell experiment, measurement order is irrelevant: observing
  //    either particle instantly determines its partner, regardless of which
  //    was designated primary at the moment of pair creation.
  {
    const[alice, bob];

    const bobSpin   = await bob;   // complement collapses first — triggers entanglement
    const aliceSpin = await alice; // primary: already determined by Bob's measurement

    assert(aliceSpin + bobSpin === 1,
      "measuring the complement first instantly determines the primary");
  }

  // 8. Quantum key distribution — complementary secret bits, no classical channel.
  //    Alice and Bob each hold a quantum reference with no determined value.
  //    Upon independent measurement, their bits are always complementary:
  //    a one-time pad segment established without any communication.
  {
    const[alice, bob];

    const [aBit, bBit] = await Promise.all([alice, bob].map(q => Promise.resolve(q)));

    assert((aBit ^ bBit) === 1,
      "QKD: entangled pair always yields complementary bits — XOR is always 1");
  }

  console.log("All quantum-const tests passed.");
}

runTests().catch(e => { console.error(e.message); process.exit(1); });
