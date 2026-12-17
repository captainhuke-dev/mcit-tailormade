<?php
/**
 * tools/check.php — static syntax checker for the mcit-tailormade repo.
 *
 * Checks:
 *   - PHP syntax (php -l) on every *.php under api/ and report/ (recursive,
 *     so api/lib/*.php is covered too).
 *   - JS syntax (node --check) on every assets/js/*.js, EXCEPT the vendor
 *     bundles JsBarcode.all.min.js and qrcode.min.js.
 *
 * Usage:  php tools/check.php        (runnable from anywhere; all paths
 *         resolve relative to the repo root = parent of tools/)
 *
 * Exit code: 0 = everything passed, 1 = at least one file failed.
 * If `node` is not on PATH the JS checks are skipped with a warning and
 * the exit code depends only on the PHP results.
 *
 * The PHP lint uses PHP_BINARY (the interpreter running this script), so it
 * always matches the php that is executing the checker — no PATH lookup,
 * no hardcoded install dir.
 */

error_reporting(E_ALL);

// ------------------------------------------------------------------ helpers

/**
 * Run a command, capture output and exit code.
 * Tries exec() first (real exit code); falls back to shell_exec() when
 * exec is disabled (exit code inferred from output).
 *
 * @return array{code:int, output:string}  code: 0 ok, 1 fail, -1 cannot run
 */
function run_cmd($cmd) {
    $disabled = array_filter(array_map('trim', explode(',', (string) ini_get('disable_functions'))));

    if (function_exists('exec') && !in_array('exec', $disabled, true)) {
        $lines = array();
        $code = 1;
        exec($cmd . ' 2>&1', $lines, $code);
        return array('code' => $code, 'output' => implode("\n", $lines));
    }

    if (function_exists('shell_exec') && !in_array('shell_exec', $disabled, true)) {
        $out = shell_exec($cmd . ' 2>&1');
        $out = ($out === null) ? '' : rtrim($out, "\r\n");
        // No exit code available: php -l prints "No syntax errors detected"
        // on success; node --check prints nothing on success.
        $ok = ($out === '') || (strpos($out, 'No syntax errors detected') !== false);
        return array('code' => $ok ? 0 : 1, 'output' => $out);
    }

    return array('code' => -1, 'output' => 'exec() and shell_exec() are both disabled in php.ini');
}

/** Collect *.php files under $dir recursively. */
function collect_php($dir) {
    $files = array();
    if (!is_dir($dir)) {
        return $files;
    }
    try {
        $it = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS)
        );
        foreach ($it as $f) {
            if ($f->isFile() && strtolower($f->getExtension()) === 'php') {
                $files[] = str_replace('\\', '/', $f->getPathname());
            }
        }
    } catch (Exception $e) {
        echo "WARNING: cannot scan $dir: " . $e->getMessage() . "\n";
    }
    sort($files);
    return $files;
}

// ------------------------------------------------------------------- setup

$root = dirname(__DIR__);
// Normalize to forward slashes so the prefix matches the normalized file paths.
$rootPrefix = str_replace('\\', '/', rtrim($root, '/\\')) . '/';

/** Relative path for display. */
function rel($rootPrefix, $path) {
    $path = str_replace('\\', '/', $path);
    return (strpos($path, $rootPrefix) === 0) ? substr($path, strlen($rootPrefix)) : $path;
}

$failures = array();   // list of "label: detail"
$checked = 0;
$passed = 0;

// ------------------------------------------------------- 1. PHP syntax check

echo "== PHP syntax check (php -l, " . PHP_VERSION . ") ==\n";

$phpFiles = array();
foreach (array('api', 'report') as $dir) {
    $found = collect_php($root . '/' . $dir);
    if (count($found) === 0 && !is_dir($root . '/' . $dir)) {
        echo "WARNING: directory {$dir}/ not found — skipped\n";
    }
    $phpFiles = array_merge($phpFiles, $found);
}

if (count($phpFiles) === 0) {
    echo "WARNING: no PHP files found under api/ or report/\n";
}

foreach ($phpFiles as $file) {
    $checked++;
    $label = rel($rootPrefix, $file);
    $r = run_cmd('"' . PHP_BINARY . '" -l "' . $file . '"');
    if ($r['code'] === 0) {
        $passed++;
    } else {
        $failures[] = $label;
        echo "  FAIL  $label\n";
        foreach (explode("\n", $r['output']) as $line) {
            if (trim($line) !== '') {
                echo "        " . trim($line) . "\n";
            }
        }
    }
}

// -------------------------------------------------------- 2. JS syntax check

$jsExcludes = array('JsBarcode.all.min.js', 'qrcode.min.js');
$jsDir = $root . '/assets/js';

$jsFiles = array();
if (is_dir($jsDir)) {
    foreach (glob($jsDir . '/*.js') as $f) {
        if (!in_array(basename($f), $jsExcludes, true)) {
            $jsFiles[] = str_replace('\\', '/', $f);
        }
    }
}
sort($jsFiles);

echo "\n== JS syntax check (node --check) ==\n";

$nodeAvailable = false;
$nodeVersion = '';
$probe = run_cmd('node --version');
// node is available if the probe exited 0 (exec path) OR its output looks like
// a version string (covers the shell_exec fallback, which has no exit code).
if ($probe['code'] === 0 || preg_match('/v?\d+\.\d+/', $probe['output']) === 1) {
    $nodeAvailable = true;
    $nodeVersion = trim($probe['output']);
}

if (!$nodeAvailable) {
    echo "WARNING: `node` not found on PATH — JS checks SKIPPED.\n";
    if (trim($probe['output']) !== '') {
        echo "         probe output: " . trim($probe['output']) . "\n";
    }
} elseif (count($jsFiles) === 0) {
    echo "WARNING: no JS files found under assets/js/\n";
} else {
    echo "(node $nodeVersion; excluding: " . implode(', ', $jsExcludes) . ")\n";
    foreach ($jsFiles as $file) {
        $checked++;
        $label = rel($rootPrefix, $file);
        $r = run_cmd('node --check "' . $file . '"');
        if ($r['code'] === 0) {
            $passed++;
        } else {
            $failures[] = $label;
            echo "  FAIL  $label\n";
            foreach (explode("\n", $r['output']) as $line) {
                if (trim($line) !== '') {
                    echo "        " . trim($line) . "\n";
                }
            }
        }
    }
}

// ----------------------------------------------------------------- summary

$failed = count($failures);
echo "\n== Summary ==\n";
echo "Checked: $checked file(s)\n";
echo "Passed:  $passed\n";
echo "Failed:  $failed\n";
if ($failed > 0) {
    echo "Failed files:\n";
    foreach ($failures as $f) {
        echo "  - $f\n";
    }
    exit(1);
}

echo "All checks passed.\n";
exit(0);