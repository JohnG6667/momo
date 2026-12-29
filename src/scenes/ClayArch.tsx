// Original prototype sculpture. Declarative geometry lets R3F dispose its resources.
export function ClayArch() {
  return (
    <group>
      <mesh position={[0, 0.36, 0]} castShadow>
        <torusGeometry args={[0.3, 0.105, 20, 48, Math.PI]} />
        <meshStandardMaterial color="#72806a" roughness={0.72} />
      </mesh>
      {[-0.3, 0.3].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.105, 0.115, 0.32, 20]} />
            <meshStandardMaterial color="#72806a" roughness={0.72} />
          </mesh>
          <mesh position={[x, 0.04, 0]} scale={[0.14, 0.04, 0.14]} castShadow>
            <sphereGeometry args={[1, 20, 12]} />
            <meshStandardMaterial color="#b48160" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
