// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.CLI.Commands.Implementation.FileSystem.Zip;
using Xunit;

namespace Squidex.CLI
{
    public sealed class FileSystemPathTests : IDisposable
    {
        private readonly string folder = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString());

        public void Dispose()
        {
            if (Directory.Exists(folder))
            {
                Directory.Delete(folder, true);
            }
        }

        [Theory]
        [InlineData("assets/file.txt")]
        [InlineData("assets/../file.txt")]
        [InlineData("file..txt")]
        public async Task Should_return_file_inside_folder(string path)
        {
            using var sut = await FileSystems.CreateAsync(Path.Combine(folder, "root"));

            var file = sut.GetFile(path);

            Assert.StartsWith(Path.Combine(folder, "root") + Path.DirectorySeparatorChar, file.FullName, StringComparison.Ordinal);
        }

        [Theory]
        [InlineData("../file.txt")]
        [InlineData("assets/../../file.txt")]
        [InlineData("../root2/file.txt")]
        public async Task Should_not_return_file_outside_of_folder(string path)
        {
            using var sut = await FileSystems.CreateAsync(Path.Combine(folder, "root"));

            Assert.Throws<InvalidOperationException>(() => sut.GetFile(path));
        }

        [Fact]
        public async Task Should_not_return_file_with_rooted_path()
        {
            using var sut = await FileSystems.CreateAsync(Path.Combine(folder, "root"));

            Assert.Throws<InvalidOperationException>(() => sut.GetFile(new FilePath("assets", Path.Combine(folder, "file.txt"))));
        }

        [Fact]
        public async Task Should_not_return_files_outside_of_folder()
        {
            using var sut = await FileSystems.CreateAsync(Path.Combine(folder, "root"));

            Assert.Throws<InvalidOperationException>(() => sut.GetFiles("..", ".*").ToList());
        }

        [Theory]
        [InlineData("../file.txt")]
        [InlineData("assets/../file.txt")]
        public void Should_not_return_zip_entry_outside_of_archive(string path)
        {
            using var sut = CreateZip();

            Assert.Throws<InvalidOperationException>(() => sut.GetFile(path));
        }

        [Fact]
        public void Should_return_zip_entry_inside_archive()
        {
            using var sut = CreateZip();

            var file = sut.GetFile("assets/file.txt");

            Assert.False(file.Exists);
        }

        private ZipFileSystem CreateZip()
        {
            Directory.CreateDirectory(folder);

            return new ZipFileSystem(new FileInfo(Path.Combine(folder, "archive.zip")));
        }
    }
}
