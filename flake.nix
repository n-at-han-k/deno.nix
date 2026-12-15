{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { nixpkgs, ... }:
    let
      forAllSystems = f: nixpkgs.lib.genAttrs nixpkgs.lib.systems.flakeExposed
        (system: f nixpkgs.legacyPackages.${system});
    in
    {
      packages = forAllSystems (pkgs:
        let
          mk = name: page: pkgs.writeShellApplication {
            inherit name;
            runtimeInputs = [ pkgs.deno ];
            text = ''
              export PAGE=${page}
              exec deno run -A --no-lock ${./.}/server.ts "$@"
            '';
          };
          table = mk "table" "table.html";
          blank = mk "blank" "blank.html";
        in
        {
          inherit table blank;
          default = table;
        });

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell { packages = [ pkgs.deno ]; };
      });
    };
}
